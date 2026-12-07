import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('health')
  health() {
    return this.buildHealth();
  }

  @Get('api/health')
  apiHealth() {
    return this.buildHealth();
  }

  private buildHealth() {
    return {
      status: 'ok',
      service: 'campus-connect-backend',
      mode: this.prisma.isDemoMode ? 'demo' : 'postgres',
      databaseConnected: this.prisma.isDatabaseConnected,
    };
  }
}