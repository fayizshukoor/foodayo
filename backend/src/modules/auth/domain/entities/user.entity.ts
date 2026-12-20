import type { UserRole } from "../user-role.js";

export class UserEntity{
    constructor(
        public readonly id: string,
        public readonly fullName: string,
        public readonly phone: string,
        public readonly email: string | null,
        public readonly passwordHash: string,
        public readonly role: UserRole,
        public readonly phoneVerified: boolean,
    ){}
}