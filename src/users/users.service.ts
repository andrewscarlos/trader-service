import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Util } from 'src/utils/utils';
import { CreateUserInput } from './user.dto';



@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserInput) {
    const salt = await Util.genSalt();
    const passwordHash = await Util.encrypt(data.password, salt);

    try {
      const user = await this.prisma.users.create({
        data: {
          email: data.email,
          name: data.name,
          salt,
          passwordHash,
        },
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      return user;
    } catch (e: any) {
      if (e?.code === 'P2002') {
        throw new ConflictException('Email já está em uso.');
      }
      throw e;
    }
  }
}
