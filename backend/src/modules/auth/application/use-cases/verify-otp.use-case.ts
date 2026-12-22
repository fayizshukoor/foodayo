import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { AuthErrorCode } from '../../domain/auth-error-codes.js';
import { USER_REPOSITORY, type IUserRepository } from '../../domain/repositories/user.repository.interface.js';
import { VerifyOtpDto } from '../dtos/verify-otp.dto.js';
import { RegistrationService } from '../registration.service.js';

@Injectable()
export class VerifyOtpUseCase {
    constructor(
        @Inject(USER_REPOSITORY) private readonly users: IUserRepository,
        private readonly registrations: RegistrationService,
    ) {}

    async execute(dto: VerifyOtpDto) {
        try {
            const user = await this.registrations.verify(dto.registration_id, dto.otp,
                data => this.users.createVerified(data));
            return {
                id: user.id,
                phone: user.phone,
                phone_verified: user.phoneVerified,
                message: 'Phone number verified successfully.',
            };
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'P2002') {
                throw new ConflictException({
                    code: AuthErrorCode.PHONE_ALREADY_EXISTS,
                    message: 'An account with this phone number already exists.',
                });
            }
            throw error;
        }
    }
}
