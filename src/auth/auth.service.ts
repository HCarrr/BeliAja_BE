import {
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { hashPassword, signJwt, verifyPassword } from './jwt.util.js';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const demoEmail = 'admin@beliaja.id';
    const existing = await this.prisma.user.findUnique({
      where: { email: demoEmail },
    });

    if (!existing) {
      await this.prisma.user.create({
        data: {
          name: 'Admin Beli Aja',
          email: demoEmail,
          passwordHash: hashPassword('beliaja123'),
        },
      });
      this.logger.log(`Akun demo ${demoEmail} berhasil dibuat di PostgreSQL.`);
    }
  }

  async register(dto: RegisterDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new ConflictException('Email sudah terdaftar.');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email: normalizedEmail,
        passwordHash: hashPassword(dto.password),
      },
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    return this.buildAuthResponse(user);
  }

  async findProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan.');
    }

    return user;
  }

  private buildAuthResponse(user: { id: number; name: string; email: string }) {
    const access_token = signJwt({
      sub: user.id,
      email: user.email,
      name: user.name,
    });

    return {
      access_token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
