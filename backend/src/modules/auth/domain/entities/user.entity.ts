export type UserRoleType = 'CUSTOMER' | 'FOOD_PROVIDER' | 'ADMIN';

export class UserEntity{
    constructor(
        public readonly id: string,
        public readonly fullName: string,
        public readonly phone: string,
        public readonly email: string | null,
        public readonly passwordHash: string,
        public readonly role: UserRoleType,
        public readonly phoneVerified: boolean,
    ){}
}