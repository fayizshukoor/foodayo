import { UserEntity, UserRoleType } from "../entities/user.entity.js";

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserData{
    fullName: string;
    phone: string;
    email?: string | null;
    passwordHash: string;
    role: UserRoleType;
}

export interface IUserRepository{
    findByPhone(phone: string): Promise<UserEntity | null>;
    findByEmail(email: string): Promise<UserEntity | null>;
    create(data: CreateUserData): Promise<UserEntity>;
}