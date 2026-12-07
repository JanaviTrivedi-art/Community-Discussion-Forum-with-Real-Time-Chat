import { Controller, Get, NotFoundException, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DemoStoreService } from '../demo/demo-store.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller('profile')
export class ProfileController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly demoStore: DemoStoreService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getMyProfile(@Req() req: { user: { userId: number } }) {
    const userId = req.user.userId;

    if (this.prisma.isDemoMode) {
      const profile = this.demoStore.getProfileStats(userId);
      if (!profile) {
        throw new NotFoundException('Profile not found.');
      }
      return profile;
    }

    const [user, posts, commentsCount, messagesCount] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, createdAt: true },
      }),
      this.prisma.post.findMany({
        where: { authorId: userId },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { comments: true } } },
      }),
      this.prisma.comment.count({ where: { authorId: userId } }),
      this.prisma.chatMessage.count({ where: { senderId: userId } }),
    ]);

    if (!user) {
      throw new NotFoundException('Profile not found.');
    }

    return {
      user,
      stats: {
        postsCount: posts.length,
        commentsCount,
        messagesCount,
      },
      posts,
    };
  }
}