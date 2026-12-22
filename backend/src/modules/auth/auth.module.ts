import { RegistrationService } from './application/registration.service.js';
import { Module } from '@nestjs/common';
import { USER_REPOSITORY } from './domain/repositories/user.repository.interface.js';
import { PrismaUserRepository } from './infrastructure/persistence/prisma-user.repository.js';
import { RegisterUseCase } from './application/use-cases/register.use-case.js';
import { AuthController } from './presentation/auth.controller.js';
import { RedisModule } from '../../redis/redis.module.js';
import { VerifyOtpUseCase } from './application/use-cases/verify-otp.use-case.js';

@Module({
    imports: [RedisModule],
    controllers: [AuthController],
    providers: [
        RegistrationService,
        RegisterUseCase,
        VerifyOtpUseCase,
        {
            provide: USER_REPOSITORY, 
            useClass: PrismaUserRepository
        },
    ],
})
export class AuthModule {}
