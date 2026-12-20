export const AuthErrorCode = {
    PHONE_ALREADY_EXISTS: 'PHONE_ALREADY_EXISTS',
    USER_NOT_FOUND: 'USER_NOT_FOUND',
    OTP_EXPIRED_OR_INVALID: 'OTP_EXPIRED_OR_INVALID',
    OTP_INVALID: 'OTP_INVALID',
} as const;

export type AuthErrorCode = (typeof AuthErrorCode)[keyof typeof AuthErrorCode];
