import { Injectable } from "@nestjs/common";
import { CreateUserData, IUserRepository } from "../../domain/repositories/user.repository.interface.js";
import { PrismaService } from "../../../../database/prisma/prisma.service.js";
import { UserEntity } from "../../domain/entities/user.entity.js";
import type { UserRole } from "../../domain/user-role.js";

@Injectable()
export class PrismaUserRepository implements IUserRepository{
    constructor(private readonly prisma: PrismaService) {}

    private toEntity(row:{
        id: bigint;
        fullName: string;
        phone: string;
        email: string | null;
        passwordHash: string;
        role: UserRole;
        phoneVerified: boolean;
    }): UserEntity{
        return new UserEntity(
            row.id.toString(),
            row.fullName,
            row.phone,
            row.email,
            row.passwordHash,
            row.role,
            row.phoneVerified
        );
    }

    async findByPhone(phone: string): Promise<UserEntity | null> {
        const row = await this.prisma.user.findUnique({ where: { phone }});
        return row ? this.toEntity(row) : null;
    }

    async create(data: CreateUserData): Promise<UserEntity> {
        const row = await this.prisma.user.create({
            data:{
                fullName: data.fullName,
                phone: data.phone,
                email: data.email ?? null,
                passwordHash: data.passwordHash,
                role: data.role
            }
        });

        return this.toEntity(row);
    }

    async markPhoneVerified(userId: string): Promise<UserEntity> {
        const row = await this.prisma.user.update({
            where: { id: BigInt(userId) },
            data: { phoneVerified: true }
        });
        return this.toEntity(row);
    }
}

