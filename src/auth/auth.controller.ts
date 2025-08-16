import {
  Body,
  Controller,
  Post,
  UseGuards,
  Headers,
  BadRequestException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    const { email, password } = body;
    if (!email || !password) {
      throw new BadRequestException('Email e senha são obrigatórios.');
    }
    return this.authService.login(email, password);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Headers('authorization') authHeader?: string) {
    if (!authHeader || !authHeader.toLowerCase().startsWith('bearer ')) {
      throw new BadRequestException('Authorization header inválido.');
    }
    const token = authHeader.slice(7).trim();
    return this.authService.logout(token);
  }
}
