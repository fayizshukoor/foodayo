import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import { USER_REPOSITORY } from "../../domain/repositories/user.repository.interface.js";
import type { IUserRepository } from "../../domain/repositories/user.repository.interface.js";
import { RedisService } from "../../../../redis/redis.service.js";
import { VerifyOtpDto } from "../dtos/verify-otp.dto.js";
import * as bcrypt from 'bcrypt';
import { AuthErrorCode } from "../../domain/auth-error-codes.js";

@Injectable()
export class VerifyOtpUseCase {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly userRepo: IUserRepository,
        private readonly redis: RedisService
    ){}

    async execute(dto: VerifyOtpDto){
        const user = await this.userRepo.findByPhone(dto.phone);
        if(!user){
            throw new NotFoundException({
                code: AuthErrorCode.USER_NOT_FOUND,
                message: 'No account found with this phone number.'
            });
        }

        if(user.phoneVerified){
            return {
                id: user.id,
                phone: user.phone,
                phone_verified: true,
                message: 'Phone number is already verified.'
            };
        }

        const key =  `otp:register:${dto.phone}`;
        const storedOtpHash = await this.redis.get(key);
        if(!storedOtpHash){
            throw new BadRequestException({
                code: AuthErrorCode.OTP_EXPIRED_OR_INVALID,
                message: 'OTP has expired or was not found. Please request a new one.'
            });
        }

        const isMatch = await bcrypt.compare(dto.otp, storedOtpHash);
        if(!isMatch){
            throw new BadRequestException({
                code: AuthErrorCode.OTP_INVALID,
                message: 'The OTP you entered is incorrect.'
            });
        }

        const updatedUser = await this.userRepo.markPhoneVerified(user.id);
        await this.redis.del(key);

        return {
            id: updatedUser.id,
            phone: updatedUser.phone,
            phone_verified: updatedUser.phoneVerified,
            message: 'Phone number verified successfully.'
        };
    }
}
