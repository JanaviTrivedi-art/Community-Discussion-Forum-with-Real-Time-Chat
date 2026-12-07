import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  isDemoMode = process.env.DEMO_MODE === 'true';
  isDatabaseConnected = false;

  async onModuleInit() {
    if (this.isDemoMode) {
      console.log('Running in Local Demo Mode (DEMO_MODE=true). PostgreSQL connection skipped.');
      return;
    }

    await this.$connect();
    this.isDatabaseConnected = true;
  }

  async onModuleDestroy() {
    if (this.isDatabaseConnected) {
      await this.$disconnect();
    }
  }
}