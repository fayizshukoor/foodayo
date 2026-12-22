import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { UserRole } from "../../domain/user-role.js";

const registerableRoles = [UserRole.CUSTOMER, UserRole.FOOD_PROVIDER] as const;

export class RegisterDto{
    @ApiProperty({ example: 'Arun Kumar' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    full_name: string;
    
    @ApiProperty({ example: '+919876543210' })
    @IsString()
    @IsNotEmpty()
    @Matches(/^\+[1-9]\d{6,14}$/, { message: 'Use international phone format, e.g. +919876543210.' })
    phone: string;

    @ApiPropertyOptional({ example: 'arun@example.com' })
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    email?: string;

    @ApiProperty({ example: 'Secret@123' })
    @IsString()
    @MinLength(8)
    @MaxLength(72) // bcrypt only uses the first 72 bytes
    @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, {
        message:
        'Password must include at least 1 lowercase letter, 1 uppercase letter, 1 number, and 1 special character.',
    })
    password: string;

    @ApiProperty({ enum: [...registerableRoles], example: UserRole.CUSTOMER })
    @IsIn(registerableRoles)
    role: (typeof registerableRoles)[number];
}
