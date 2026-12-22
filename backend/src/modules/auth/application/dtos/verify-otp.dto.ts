import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, Matches } from 'class-validator';

export class SendOtpDto {
    @ApiProperty({ example: '207c12ae-33ae-4951-92cc-c3217fcd22b8' })
    @IsUUID('4')
    registration_id: string;
}

export class VerifyOtpDto extends SendOtpDto {
    @ApiProperty({ example: '123456' })
    @Matches(/^\d{6}$/, { message: 'OTP must contain exactly 6 digits.' })
    otp: string;
}
