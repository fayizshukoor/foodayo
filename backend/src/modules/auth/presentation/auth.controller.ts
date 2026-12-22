import { RegistrationService } from '../application/registration.service.js';
import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RegisterUseCase } from "../application/use-cases/register.use-case.js";
import { RegisterDto } from "../application/dtos/register.dto.js";
import { SendOtpDto, VerifyOtpDto } from "../application/dtos/verify-otp.dto.js";
import { VerifyOtpUseCase } from "../application/use-cases/verify-otp.use-case.js";

@ApiTags('Auth')
@Controller('auth')
export class AuthController{
    constructor(
        private readonly registrations: RegistrationService,
        private readonly registerUseCase: RegisterUseCase,
        private readonly verifyOtpUseCase: VerifyOtpUseCase
    ) {}

    @Post('register')
    @ApiOperation({summary: 'Start registration and return registration_id'})
    register(@Body() dto: RegisterDto){
        return this.registerUseCase.execute(dto);
    }

    @Post('send-otp')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({summary: 'Resend a pending registration OTP'})
    sendOtp(@Body() dto: SendOtpDto){
        return this.registrations.resend(dto.registration_id);
    }

    @Post('verify-otp')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({summary: 'Verify phone number using 6-digit OTP'})
    verifyOtp(@Body() dto: VerifyOtpDto){
        return this.verifyOtpUseCase.execute(dto);
    }
}