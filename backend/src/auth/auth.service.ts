import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DemoStoreService } from '../demo/demo-store.service';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly demoStore: DemoStoreService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();

    if (this.prisma.isDemoMode) {
      const existing = this.demoStore.findUserByEmail(email);
      if (existing) {
        throw new ConflictException('An account with this email already exists.');
      }
      const passwordHash = await bcrypt.hash(dto.password, 10);
      const user = this.demoStore.createUser(dto.name.trim(), email, passwordHash);
      return this.buildAuthResponse({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      });
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return this.buildAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();

    if (this.prisma.isDemoMode) {
      const user = this.demoStore.findUserByEmail(email);
      if (!user) {
        throw new UnauthorizedException('Invalid email or password.');
      }
      const matches = await bcrypt.compare(dto.password, user.passwordHash);
      if (!matches) {
        throw new UnauthorizedException('Invalid email or password.');
      }
      return this.buildAuthResponse({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      });
    }

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    return this.buildAuthResponse({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  }

  async getProfile(userId: number) {
    if (this.prisma.isDemoMode) {
      const user = this.demoStore.findUserById(userId);
      if (!user) {
        throw new UnauthorizedException('User not found.');
      }
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      };
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }
    return user;
  }

  private buildAuthResponse(user: {
    id: number;
    name: string;
    email: string;
    createdAt: Date | string;
  }) {
    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      name: user.name,
    });

    return {
      accessToken: token,
      user,
    };
  }
}