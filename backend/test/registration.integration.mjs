// Run after npm run build against disposable services only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../dist/app.module.js';
import { PrismaService } from '../dist/database/prisma/prisma.service.js';
import { RedisService } from '../dist/redis/redis.service.js';
import { USER_REPOSITORY } from '../dist/modules/auth/domain/repositories/user.repository.interface.js';

test('Redis registration lifecycle', async t => {
    assert.equal(process.env.REGISTRATION_TEST, '1');
    process.env.NODE_ENV = 'development';
    const app = await NestFactory.create(AppModule, { logger: false });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
    t.after(() => app.close());
    const db = app.get(PrismaService);
    const redis = app.get(RedisService);
    const post = (path, data) => request(app.getHttpServer()).post('/auth/' + path).send(data);
    const phone = '+919' + randomInt(100000000, 999999999);
    const dto = { phone, full_name: 'Registration Test', password: 'Example!123', role: 'CUSTOMER' };
    let otp;
    t.mock.method(console, 'log', line => {
        if (line.startsWith('[DEV OTP]')) otp = line.slice(-6);
    });
    const start = async () => {
        const { body } = await post('register', dto).expect(201);
        assert.equal(body.otp_expires_in, 300);
        assert.ok(body.registration_id);
        return { registration_id: body.registration_id };
    };
    const first = await start();
    const pending = 'registration:' + first.registration_id;
    const code = 'otp:register:' + first.registration_id;
    assert.equal(await db.user.count({ where: { phone } }), 0);
    assert.ok(!(await redis.get(pending)).includes(dto.password));
    await post('send-otp', first).expect(429);
    await post('verify-otp', { ...first, otp: '000000' }).expect(400);
    await redis.del(code);
    await post('verify-otp', { ...first, otp }).expect(400);
    await redis.del('otp:cooldown:' + phone);
    await post('send-otp', first).expect(200);
    const valid = { ...first, otp };
    await redis.del('otp:cooldown:' + phone);
    const second = await start();
    const repo = app.get(USER_REPOSITORY);
    const failure = t.mock.method(repo, 'createVerified', async () => { throw new Error('insert failed'); });
    await post('verify-otp', valid).expect(500);
    failure.mock.restore();
    assert.ok(await redis.get(pending));
    const results = await Promise.all([post('verify-otp', valid), post('verify-otp', valid)]);
    assert.deepEqual(results.map(r => r.status).sort(), [200, 400]);
    assert.equal((await db.user.findUnique({ where: { phone } })).phoneVerified, true);
    assert.equal(await redis.get(pending), null);
    assert.equal(await redis.get(code), null);
    await post('verify-otp', valid).expect(400);
    await post('verify-otp', { ...second, otp }).expect(409);
    await post('register', dto).expect(409);
    // The losing parallel request may have arrived after the winning cleanup.
    const attempts = Number(await redis.get('otp:attempts:' + phone));
    for (let i = attempts; i < 5; i++) {
        await post('verify-otp', { ...second, otp: '000000' }).expect(400);
    }
    await post('verify-otp', { ...second, otp }).expect(429);
    await redis.del('registration:' + second.registration_id);
    await post('send-otp', second).expect(400);
    await db.user.delete({ where: { phone } });
});
