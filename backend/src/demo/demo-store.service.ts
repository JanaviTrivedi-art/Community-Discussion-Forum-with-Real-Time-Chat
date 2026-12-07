import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

export interface DemoUser {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export interface DemoPost {
  id: number;
  title: string;
  content: string;
  category: string;
  authorId: number;
  createdAt: string;
  updatedAt: string;
}

export interface DemoComment {
  id: number;
  content: string;
  postId: number;
  authorId: number;
  createdAt: string;
}

export interface DemoChatMessage {
  id: number;
  room: string;
  content: string;
  senderId: number;
  createdAt: string;
}

export interface DemoNotification {
  id: number;
  userId: number;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

interface DemoStoreData {
  nextIds: {
    user: number;
    post: number;
    comment: number;
    message: number;
    notification: number;
  };
  users: DemoUser[];
  posts: DemoPost[];
  comments: DemoComment[];
  messages: DemoChatMessage[];
  notifications: DemoNotification[];
}

@Injectable()
export class DemoStoreService {
  private readonly storePath = path.join(process.cwd(), '.demo-data', 'store.json');
  private data: DemoStoreData;

  constructor() {
    this.data = this.loadOrSeed();
  }

  private loadOrSeed(): DemoStoreData {
    if (fs.existsSync(this.storePath)) {
      try {
        const raw = fs.readFileSync(this.storePath, 'utf-8');
        return JSON.parse(raw) as DemoStoreData;
      } catch {
        // Fall through to re-seed if demo file was corrupted
      }
    }

    const now = Date.now();
    const passwordHash = bcrypt.hashSync('password123', 10);

    const seeded: DemoStoreData = {
      nextIds: { user: 3, post: 5, comment: 3, message: 5, notification: 3 },
      users: [
        {
          id: 1,
          name: 'Alice Rivera',
          email: 'alice@example.com',
          passwordHash,
          createdAt: new Date(now - 86400000 * 3).toISOString(),
        },
        {
          id: 2,
          name: 'Bob Patel',
          email: 'bob@example.com',
          passwordHash,
          createdAt: new Date(now - 86400000 * 2).toISOString(),
        },
      ],
      posts: [
        {
          id: 1,
          title: 'Welcome to Campus Connect Discussion Forum!',
          content:
            'Say hello, share what courses or side projects you are working on this semester, and hop into Live Chat to connect in real time.',
          category: 'General',
          authorId: 1,
          createdAt: new Date(now - 3600000 * 18).toISOString(),
          updatedAt: new Date(now - 3600000 * 18).toISOString(),
        },
        {
          id: 2,
          title: 'Friday Study Group: Full-Stack Web & TypeScript',
          content:
            'We are meeting in #study-group at 5 PM to walk through REST APIs, JWT authentication, and clean React state management.',
          category: 'Study Group',
          authorId: 2,
          createdAt: new Date(now - 3600000 * 10).toISOString(),
          updatedAt: new Date(now - 3600000 * 10).toISOString(),
        },
        {
          id: 3,
          title: 'How do Socket.IO channels & typing indicators work?',
          content:
            'When you switch rooms on the Chat page, the client emits joinRoom to fetch message history and sends typing events when you type.',
          category: 'Q&A',
          authorId: 1,
          createdAt: new Date(now - 3600000 * 5).toISOString(),
          updatedAt: new Date(now - 3600000 * 5).toISOString(),
        },
        {
          id: 4,
          title: 'Built a Pomodoro timer widget in React + Tailwind',
          content:
            'Just wrapped up a clean 25/5 focus timer for finals week! Happy to share tips on keeping Tailwind styles readable.',
          category: 'Showcase',
          authorId: 2,
          createdAt: new Date(now - 3600000 * 2).toISOString(),
          updatedAt: new Date(now - 3600000 * 2).toISOString(),
        },
      ],
      comments: [
        {
          id: 1,
          content: 'Glad to be here! Looking forward to the Friday TypeScript session.',
          postId: 1,
          authorId: 2,
          createdAt: new Date(now - 3600000 * 16).toISOString(),
        },
        {
          id: 2,
          content: 'Count me in! Let us also review Prisma queries during the meetup.',
          postId: 2,
          authorId: 1,
          createdAt: new Date(now - 3600000 * 8).toISOString(),
        },
      ],
      messages: [
        {
          id: 1,
          room: 'general',
          content: 'Welcome to #general! Feel free to introduce yourself.',
          senderId: 1,
          createdAt: new Date(now - 3600000 * 4).toISOString(),
        },
        {
          id: 2,
          room: 'general',
          content: 'Hey Alice! Excited to collaborate in Campus Connect.',
          senderId: 2,
          createdAt: new Date(now - 3600000 * 3).toISOString(),
        },
        {
          id: 3,
          room: 'study-group',
          content: 'Today we are reviewing Next.js App Router and NestJS controllers.',
          senderId: 2,
          createdAt: new Date(now - 3600000 * 2).toISOString(),
        },
        {
          id: 4,
          room: 'help-desk',
          content: 'Post any setup or troubleshooting questions in #help-desk!',
          senderId: 1,
          createdAt: new Date(now - 3600000).toISOString(),
        },
      ],
      notifications: [
        {
          id: 1,
          userId: 1,
          message: 'Bob Patel replied to "Welcome to Campus Connect Discussion Forum!"',
          link: '/posts/1',
          read: false,
          createdAt: new Date(now - 3600000 * 16).toISOString(),
        },
        {
          id: 2,
          userId: 2,
          message: 'Alice Rivera replied to "Friday Study Group: Full-Stack Web & TypeScript"',
          link: '/posts/2',
          read: false,
          createdAt: new Date(now - 3600000 * 8).toISOString(),
        },
      ],
    };

    this.save(seeded);
    return seeded;
  }

  private save(nextData: DemoStoreData = this.data) {
    fs.mkdirSync(path.dirname(this.storePath), { recursive: true });
    fs.writeFileSync(this.storePath, JSON.stringify(nextData, null, 2), 'utf-8');
  }

  findUserByEmail(email: string): DemoUser | undefined {
    return this.data.users.find((u) => u.email === email);
  }

  findUserById(id: number): DemoUser | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  createUser(name: string, email: string, passwordHash: string): DemoUser {
    const user: DemoUser = {
      id: this.data.nextIds.user++,
      name,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    this.data.users.push(user);
    this.addNotification(
      user.id,
      'Welcome to Campus Connect! Create a discussion or join #general in Live Chat.',
      '/chat',
    );
    this.save();
    return user;
  }

  listPosts(category?: string, search?: string) {
    const searchTerm = search?.trim().toLowerCase();
    return this.data.posts
      .filter((post) => {
        if (category && category !== 'All' && post.category !== category) {
          return false;
        }
        if (searchTerm) {
          const hay = `${post.title} ${post.content} ${post.category}`.toLowerCase();
          if (!hay.includes(searchTerm)) return false;
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((post) => {
        const author = this.findUserById(post.authorId);
        const commentCount = this.data.comments.filter((c) => c.postId === post.id).length;
        return {
          ...post,
          author: { id: post.authorId, name: author?.name || 'Member' },
          _count: { comments: commentCount },
        };
      });
  }

  findPost(id: number) {
    const post = this.data.posts.find((p) => p.id === id);
    if (!post) return null;

    const author = this.findUserById(post.authorId);
    const comments = this.data.comments
      .filter((c) => c.postId === id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((c) => {
        const commentAuthor = this.findUserById(c.authorId);
        return {
          ...c,
          author: { id: c.authorId, name: commentAuthor?.name || 'Member' },
        };
      });

    return {
      ...post,
      author: { id: post.authorId, name: author?.name || 'Member' },
      comments,
    };
  }

  createPost(authorId: number, title: string, content: string, category: string) {
    const now = new Date().toISOString();
    const post: DemoPost = {
      id: this.data.nextIds.post++,
      title,
      content,
      category,
      authorId,
      createdAt: now,
      updatedAt: now,
    };
    this.data.posts.push(post);
    this.save();

    const author = this.findUserById(authorId);
    return {
      ...post,
      author: { id: authorId, name: author?.name || 'Member' },
      _count: { comments: 0 },
    };
  }

  deletePost(id: number) {
    this.data.posts = this.data.posts.filter((p) => p.id !== id);
    this.data.comments = this.data.comments.filter((c) => c.postId !== id);
    this.save();
  }

  addComment(postId: number, authorId: number, content: string) {
    const comment: DemoComment = {
      id: this.data.nextIds.comment++,
      content,
      postId,
      authorId,
      createdAt: new Date().toISOString(),
    };
    this.data.comments.push(comment);

    const post = this.data.posts.find((p) => p.id === postId);
    const commenter = this.findUserById(authorId);
    if (post && post.authorId !== authorId) {
      this.addNotification(
        post.authorId,
        `${commenter?.name || 'Someone'} replied to "${post.title}"`,
        `/posts/${post.id}`,
      );
    }

    this.save();
    return {
      ...comment,
      author: { id: authorId, name: commenter?.name || 'Member' },
    };
  }

  getRecentMessages(room: string, limit = 50) {
    return this.data.messages
      .filter((m) => m.room === room)
      .slice(-limit)
      .map((m) => {
        const sender = this.findUserById(m.senderId);
        return {
          ...m,
          sender: { id: m.senderId, name: sender?.name || 'Member' },
        };
      });
  }

  saveMessage(room: string, senderId: number, content: string) {
    const message: DemoChatMessage = {
      id: this.data.nextIds.message++,
      room,
      senderId,
      content,
      createdAt: new Date().toISOString(),
    };
    this.data.messages.push(message);
    this.save();

    const sender = this.findUserById(senderId);
    return {
      ...message,
      sender: { id: senderId, name: sender?.name || 'Member' },
    };
  }

  getProfileStats(userId: number) {
    const user = this.findUserById(userId);
    if (!user) return null;

    const posts = this.data.posts
      .filter((p) => p.authorId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((p) => ({
        ...p,
        _count: {
          comments: this.data.comments.filter((c) => c.postId === p.id).length,
        },
      }));

    const commentCount = this.data.comments.filter((c) => c.authorId === userId).length;
    const messageCount = this.data.messages.filter((m) => m.senderId === userId).length;

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      stats: {
        postsCount: posts.length,
        commentsCount: commentCount,
        messagesCount: messageCount,
      },
      posts,
    };
  }

  addNotification(userId: number, message: string, link: string | null = null) {
    const notification: DemoNotification = {
      id: this.data.nextIds.notification++,
      userId,
      message,
      link,
      read: false,
      createdAt: new Date().toISOString(),
    };
    this.data.notifications.push(notification);
  }

  listNotifications(userId: number) {
    return this.data.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  markAllNotificationsRead(userId: number) {
    for (const item of this.data.notifications) {
      if (item.userId === userId) {
        item.read = true;
      }
    }
    this.save();
  }
}