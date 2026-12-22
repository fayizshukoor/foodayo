export const AuthErrorCode = {
    PHONE_ALREADY_EXISTS: 'PHONE_ALREADY_EXISTS',
    REGISTRATION_EXPIRED: 'REGISTRATION_EXPIRED',
    OTP_RATE_LIMITED: 'OTP_RATE_LIMITED',
    OTP_EXPIRED_OR_INVALID: 'OTP_EXPIRED_OR_INVALID',
    OTP_INVALID: 'OTP_INVALID',
} as const;

export type AuthErrorCode = (typeof AuthErrorCode)[keyof typeof AuthErrorCode];
