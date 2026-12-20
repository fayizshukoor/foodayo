import type { UserEntity } from "../entities/user.entity.js";
import type { UserRole } from "../user-role.js";

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserData{
    fullName: string;
    phone: string;
    email?: string | null;
    passwordHash: string;
    role: UserRole;
}

export interface IUserRepository{
    findByPhone(phone: string): Promise<UserEntity | null>;
    create(data: CreateUserData): Promise<UserEntity>;
    markPhoneVerified(userId: string): Promise<UserEntity>;
}