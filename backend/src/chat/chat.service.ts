import { Injectable } from '@nestjs/common';
import { DemoStoreService } from '../demo/demo-store.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly demoStore: DemoStoreService,
  ) {}

  async getRecentMessages(room: string, limit = 50) {
    if (this.prisma.isDemoMode) {
      return this.demoStore.getRecentMessages(room, limit);
    }

    const messages = await this.prisma.chatMessage.findMany({
      where: { room },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        sender: { select: { id: true, name: true } },
      },
    });

    return messages.reverse();
  }

  saveMessage(room: string, senderId: number, content: string) {
    if (this.prisma.isDemoMode) {
      return this.demoStore.saveMessage(room, senderId, content.trim());
    }

    return this.prisma.chatMessage.create({
      data: {
        room,
        senderId,
        content: content.trim(),
      },
      include: {
        sender: { select: { id: true, name: true } },
      },
    });
  }
}