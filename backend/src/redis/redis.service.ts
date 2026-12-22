import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
    private client: Redis;

    onModuleInit() {
        this.client = new Redis({
            host: process.env.REDIS_HOST ?? 'localhost',
            port: Number(process.env.REDIS_PORT ?? 6379),
        });
    }

    async onModuleDestroy() {
        await this.client.quit();
    }

    async setWithTtl(key: string, value: string, ttlSeconds: number): Promise<void> {
        await this.client.set(key, value, 'EX', ttlSeconds);
    }

    async get(key: string): Promise<string | null> {
        return this.client.get(key);
    }

    async setIfAbsent(key: string, value: string, ttlSeconds: number): Promise<boolean> {
        return (await this.client.set(key, value, 'EX', ttlSeconds, 'NX')) === 'OK';
    }

    async runScript(script: string, keys: string[], args: string[]): Promise<unknown> {
        return this.client.eval(script, keys.length, ...keys, ...args);
    }

    async del(...keys: string[]): Promise<void> {
        await this.client.del(...keys);
    }
}
