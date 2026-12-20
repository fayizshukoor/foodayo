import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, Matches } from "class-validator";

export class VerifyOtpDto {
    @ApiProperty({example: '+919876543210'})
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiProperty({example: '123456'})
    @IsString()
    @Matches(/^\d{6}$/, { message: 'OTP must contain exactly 6 digits.' })
    otp: string;
}
