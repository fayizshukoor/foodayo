import { ConflictException, Inject, Injectable } from "@nestjs/common";
import { USER_REPOSITORY } from "../../domain/repositories/user.repository.interface.js";
import type { IUserRepository } from "../../domain/repositories/user.repository.interface.js";
import { RedisService } from "../../../../redis/redis.service.js";
import { RegisterDto } from "../dtos/register.dto.js";
import * as bcrypt from 'bcrypt';

@Injectable()
export class RegisterUseCase {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepo: IUserRepository,
        private readonly redis: RedisService
    ) { }

    async execute(dto: RegisterDto) {
        const existingPhone = await this.userRepo.findByPhone(dto.phone);
        if (existingPhone) {
            throw new ConflictException({
                code: 'PHONE_ALREADY_EXISTS',
                message: 'An account with this phone number already exists.'
            });
        }

        if (dto.email) {
            const existingEmail = await this.userRepo.findByEmail(dto.email);
            if (existingEmail) {
                throw new ConflictException({
                    code: 'EMAIL_ALREADY_EXISTS',
                    message: 'An account with this email already exists. '
                })
            }
        }

        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.userRepo.create({
            fullName: dto.full_name,
            phone: dto.phone,
            email: dto.email ?? null,
            passwordHash,
            role: dto.role
        });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpHash = await bcrypt.hash(otp, 10);
        await this.redis.setWithTtl(`otp:register:${dto.phone}`, otpHash, 300);

        // development logging
        console.log(`[DEV OTP] ${dto.phone} => ${otp}`);

        return {
            id: user.id,
            full_name: user.fullName,
            phone: user.phone,
            email: user.email,
            role: user.role,
            phone_verified: user.phoneVerified
        };
    }
}