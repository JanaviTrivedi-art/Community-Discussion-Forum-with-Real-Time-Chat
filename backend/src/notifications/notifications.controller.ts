import { Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DemoStoreService } from '../demo/demo-store.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly demoStore: DemoStoreService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async list(@Req() req: { user: { userId: number } }) {
    const userId = req.user.userId;

    if (this.prisma.isDemoMode) {
      const items = this.demoStore.listNotifications(userId);
      return {
        unreadCount: items.filter((n) => !n.read).length,
        items,
      };
    }

    const items = await this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    return {
      unreadCount: items.filter((n) => !n.read).length,
      items,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('read')
  async markAllRead(@Req() req: { user: { userId: number } }) {
    const userId = req.user.userId;

    if (this.prisma.isDemoMode) {
      this.demoStore.markAllNotificationsRead(userId);
      return { updated: true };
    }

    await this.prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });

    return { updated: true };
  }
}