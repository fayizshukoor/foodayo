import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RegisterUseCase } from "../application/use-cases/register.use-case.js";
import { RegisterDto } from "../application/dtos/register.dto.js";
import { VerifyOtpDto } from "../application/dtos/verify-otp.dto.js";
import { VerifyOtpUseCase } from "../application/use-cases/verify-otp.use-case.js";

@ApiTags('Auth')
@Controller('auth')
export class AuthController{
    constructor(
        private readonly registerUseCase: RegisterUseCase,
        private readonly verifyOtpUseCase: VerifyOtpUseCase
    ) {}

    @Post('register')
    @ApiOperation({summary: 'Register a new customer or food provider'})
    register(@Body() dto: RegisterDto){
        return this.registerUseCase.execute(dto);
    }

    @Post('verify-otp')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({summary: 'Verify phone number using 6-digit OTP'})
    verifyOtp(@Body() dto: VerifyOtpDto){
        return this.verifyOtpUseCase.execute(dto);
    }
}