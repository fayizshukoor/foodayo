import { Body, Controller, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { RegisterUseCase } from "../application/use-cases/register.use-case.js";
import { RegisterDto } from "../application/dtos/register.dto.js";

@ApiTags('Auth')
@Controller('auth')
export class AuthController{
    constructor(private readonly registerUseCase: RegisterUseCase) {}

    @Post('register')
    @ApiOperation({summary: 'Register a new customer or food provider'})
    register(@Body() dto: RegisterDto){
        return this.registerUseCase.execute(dto);
    }
}