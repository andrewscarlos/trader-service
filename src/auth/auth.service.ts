import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Util } from 'src/utils/utils';
import * as ms from 'ms';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}
  private blacklist: Record<string, boolean> = {};

  async login(email: string, password: string) {
    const user = await this.prisma.users.findUnique({ where: { email } });
    if (!user) throw new UnauthorizedException('Credenciais inválidas');
    if (!user.isActive) throw new UnauthorizedException('Usuário inativo');
    const ok = await Util.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Credenciais inválidas');

    if (!user.isActive) throw new UnauthorizedException('Usuário inativo');

    const payload = { sub: user.id, email: user.email };
    const token = await this.jwt.signAsync(payload);

    return { token, id: user.id };
  }

  logout(token: string) {
    this.blacklist[token] = true;

    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    const delay =
      typeof expiresIn === 'string' ? ms(expiresIn) : expiresIn * 1000;

    setTimeout(() => {
      delete this.blacklist[token];
    }, delay);

    return { message: 'Logout realizado com sucesso' };
  }

  isTokenBlacklisted(token: string): boolean {
    return !!this.blacklist[token];
  }
}
