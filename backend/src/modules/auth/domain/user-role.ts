export const UserRole = {
    CUSTOMER: 'CUSTOMER',
    FOOD_PROVIDER: 'FOOD_PROVIDER',
    ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
