import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DemoStoreService } from '../demo/demo-store.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly demoStore: DemoStoreService,
  ) {}

  findAll(category?: string, search?: string) {
    if (this.prisma.isDemoMode) {
      return this.demoStore.listPosts(category, search);
    }

    const searchTerm = search?.trim();
    const where: Record<string, unknown> = {};
    if (category && category !== 'All') {
      where.category = category;
    }
    if (searchTerm) {
      where.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { content: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return this.prisma.post.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
    });
  }

  async findOne(id: number) {
    if (this.prisma.isDemoMode) {
      const post = this.demoStore.findPost(id);
      if (!post) {
        throw new NotFoundException('Discussion post not found.');
      }
      return post;
    }

    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        comments: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Discussion post not found.');
    }

    return post;
  }

  create(userId: number, dto: CreatePostDto) {
    if (this.prisma.isDemoMode) {
      return this.demoStore.createPost(
        userId,
        dto.title.trim(),
        dto.content.trim(),
        dto.category?.trim() || 'General',
      );
    }

    return this.prisma.post.create({
      data: {
        title: dto.title.trim(),
        content: dto.content.trim(),
        category: dto.category?.trim() || 'General',
        authorId: userId,
      },
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
    });
  }

  async remove(id: number, userId: number) {
    if (this.prisma.isDemoMode) {
      const post = this.demoStore.findPost(id);
      if (!post) {
        throw new NotFoundException('Discussion post not found.');
      }
      if (post.authorId !== userId) {
        throw new ForbiddenException('You can only delete your own posts.');
      }
      this.demoStore.deletePost(id);
      return { deleted: true, id };
    }

    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) {
      throw new NotFoundException('Discussion post not found.');
    }
    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own posts.');
    }

    await this.prisma.post.delete({ where: { id } });
    return { deleted: true, id };
  }

  async addComment(postId: number, userId: number, dto: CreateCommentDto) {
    if (this.prisma.isDemoMode) {
      const post = this.demoStore.findPost(postId);
      if (!post) {
        throw new NotFoundException('Discussion post not found.');
      }
      return this.demoStore.addComment(postId, userId, dto.content.trim());
    }

    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Discussion post not found.');
    }

    const comment = await this.prisma.comment.create({
      data: {
        content: dto.content.trim(),
        postId,
        authorId: userId,
      },
      include: {
        author: { select: { id: true, name: true } },
      },
    });

    if (post.authorId !== userId) {
      await this.prisma.notification.create({
        data: {
          userId: post.authorId,
          message: `${comment.author.name} replied to "${post.title}"`,
          link: `/posts/${post.id}`,
        },
      });
    }

    return comment;
  }
}