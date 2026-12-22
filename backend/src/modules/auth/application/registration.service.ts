import { randomInt, randomUUID } from 'node:crypto';
import { BadRequestException, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RedisService } from '../../../redis/redis.service.js';
import { AuthErrorCode } from '../domain/auth-error-codes.js';
import type { CreateUserData } from '../domain/repositories/user.repository.interface.js';

const registrationTtl = 900;
const otpTtl = 300;
const maxAttempts = 5;

function expired() {
    return new BadRequestException({
        code: AuthErrorCode.REGISTRATION_EXPIRED,
        message: 'Registration expired. Please register again.',
    });
}

function limited(message: string) {
    return new HttpException({ code: AuthErrorCode.OTP_RATE_LIMITED, message }, HttpStatus.TOO_MANY_REQUESTS);
}

@Injectable()
export class RegistrationService {
    constructor(private readonly redis: RedisService) {}

    async reserveSend(phone: string) {
        if (!await this.redis.setIfAbsent(`otp:cooldown:${phone}`, '1', 60)) {
            throw limited('Wait 60 seconds between OTP requests.');
        }
    }

    private async pending(id: string): Promise<CreateUserData> {
        const data = await this.redis.get(`registration:${id}`);
        if (!data) throw expired();
        return JSON.parse(data) as CreateUserData;
    }

    async resend(id: string) {
        const data = await this.pending(id);
        await this.reserveSend(data.phone);
        return this.issue(id, data, true);
    }

    async issue(id: string, data: CreateUserData, resend = false) {
        const otp = randomInt(100_000, 1_000_000).toString();
        const hash = await bcrypt.hash(otp, 10);
        // A resend must never recreate a completed registration or extend its lifetime.
        const seconds = await this.redis.runScript(`
            if redis.call('exists', KEYS[3]) == 1 then return -1 end
            if ARGV[1] ~= '' then
                redis.call('set', KEYS[1], ARGV[1], 'EX', ARGV[2])
            end
            local ttl = math.min(redis.call('ttl', KEYS[1]), tonumber(ARGV[4]))
            if ttl < 1 then return 0 end
            redis.call('set', KEYS[2], ARGV[3], 'EX', ttl)
            return ttl
        `, [`registration:${id}`, `otp:register:${id}`, `verifying:${id}`],
        [resend ? '' : JSON.stringify(data), String(registrationTtl), hash, String(otpTtl)]);
        if (seconds === -1) throw limited('Verification in progress.');
        if (!seconds) throw expired();

        // Local development only, pending SMS integration.
        if (process.env.NODE_ENV === 'development') {
            console.log(`[DEV OTP] ${data.phone} => ${otp}`);
        }
        return { registration_id: id, otp_expires_in: seconds };
    }

    async verify<T>(id: string, otp: string, create: (data: CreateUserData) => Promise<T>): Promise<T> {
        const data = await this.pending(id);
        const key = `otp:register:${id}`;
        const hash = await this.redis.get(key);
        const invalid = new BadRequestException({
            code: AuthErrorCode.OTP_EXPIRED_OR_INVALID,
            message: 'OTP expired or replaced. Please request a new one.',
        });
        if (!hash) throw invalid;

        // Reserve each attempt before bcrypt so concurrent guesses share the same limit.
        const attempts = await this.redis.runScript(`
            local n = redis.call('incr', KEYS[1])
            if n == 1 then redis.call('expire', KEYS[1], ARGV[1]) end
            return n
        `, [`otp:attempts:${data.phone}`], [String(registrationTtl)]);
        if (Number(attempts) > maxAttempts) throw limited('Too many attempts. Try again later.');
        if (!await bcrypt.compare(otp, hash)) {
            throw new BadRequestException({ code: AuthErrorCode.OTP_INVALID, message: 'Incorrect OTP.' });
        }

        const lock = `verifying:${id}`;
        const token = randomUUID();
        // Recheck expiry and rotation after bcrypt and claim this attempt atomically.
        const claimed = await this.redis.runScript(`
            if redis.call('get', KEYS[1]) ~= ARGV[1] or redis.call('exists', KEYS[2]) == 0 then
                return 0
            end
            if redis.call('set', KEYS[3], ARGV[2], 'NX', 'EX', 30) then return 1 end
            return 0
        `, [key, `registration:${id}`, lock], [hash, token]);
        if (!claimed) throw invalid;

        let committed = false;
        try {
            const user = await create(data);
            committed = true;
            return user;
        } finally {
            // Keep the OTP retryable after a failed insert. PostgreSQL enforces phone uniqueness.
            await this.redis.runScript(`
                if redis.call('get', KEYS[1]) == ARGV[1] then
                    redis.call('del', KEYS[1])
                    if ARGV[2] == '1' then redis.call('del', KEYS[2], KEYS[3]) end
                end
            `, [lock, key, `registration:${id}`], [token, committed ? '1' : '0'])
                .catch(() => Logger.warn('Registration cleanup failed. Keys will expire.'));
        }
    }
}
