import { randomUUID } from 'node:crypto';
import { ConflictException, Inject, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthErrorCode } from '../../domain/auth-error-codes.js';
import { USER_REPOSITORY, type IUserRepository } from '../../domain/repositories/user.repository.interface.js';
import { RegisterDto } from '../dtos/register.dto.js';
import { RegistrationService } from '../registration.service.js';

@Injectable()
export class RegisterUseCase {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly users: IUserRepository,
        private readonly registrations: RegistrationService,
    ) {}

    async execute(dto: RegisterDto) {
        if (await this.users.findByPhone(dto.phone)) {
            throw new ConflictException({
                code: AuthErrorCode.PHONE_ALREADY_EXISTS,
                message: 'An account with this phone number already exists.',
            });
        }

        await this.registrations.reserveSend(dto.phone);
        const id = randomUUID();
        return this.registrations.issue(id, {
            fullName: dto.full_name,
            phone: dto.phone,
            email: dto.email ?? null,
            passwordHash: await bcrypt.hash(dto.password, 10),
            role: dto.role,
        });
    }
}
