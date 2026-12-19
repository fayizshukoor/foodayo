import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';
export class RegisterDto{
    @ApiProperty({ example: 'Arun Kumar' })
    @IsString()
    @IsNotEmpty()
    full_name: string;
    
    @ApiProperty({ example: '+919876543210' })
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiPropertyOptional({ example: 'arun@example.com' })
    @IsString()
    @IsNotEmpty()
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
    @ApiProperty({ enum: ['CUSTOMER', 'FOOD_PROVIDER'], example: 'CUSTOMER'})
    @IsIn(['CUSTOMER' , 'FOOD_PROVIDER'])
    role: 'CUSTOMER' | 'FOOD_PROVIDER';
    
}