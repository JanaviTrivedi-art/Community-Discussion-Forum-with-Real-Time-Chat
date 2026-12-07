import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('Seed skipped: database already contains users.');
    return;
  }

  const passwordHash = await bcrypt.hash('password123', 10);

  const alice = await prisma.user.create({
    data: {
      name: 'Alice Rivera',
      email: 'alice@example.com',
      passwordHash,
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Patel',
      email: 'bob@example.com',
      passwordHash,
    },
  });

  const welcomePost = await prisma.post.create({
    data: {
      title: 'Welcome to the Community Discussion Forum!',
      content:
        'Introduce yourself here, share what you are currently learning or building, and hop into the Live Chat tab to talk in real time.',
      category: 'General',
      authorId: alice.id,
    },
  });

  await prisma.post.create({
    data: {
      title: 'Tips for learning Next.js and NestJS together',
      content:
        'Keep your API routes predictable, use DTOs for request validation, and separate your frontend fetch helpers into lib/api.ts so components stay clean.',
      category: 'Showcase',
      authorId: bob.id,
    },
  });

  await prisma.post.create({
    data: {
      title: 'How does Socket.IO room switching work?',
      content:
        'When you click a channel like #general or #help-desk, the client emits joinRoom and receives the last 50 messages stored in PostgreSQL.',
      category: 'Q&A',
      authorId: alice.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'Excited to be here! Looking forward to discussing full-stack projects.',
      postId: welcomePost.id,
      authorId: bob.id,
    },
  });

  await prisma.chatMessage.createMany({
    data: [
      {
        room: 'general',
        content: 'Hey everyone! Welcome to the #general live chat room.',
        senderId: alice.id,
      },
      {
        room: 'general',
        content: 'Hi Alice! Real-time messaging is up and running.',
        senderId: bob.id,
      },
      {
        room: 'help-desk',
        content: 'Drop your setup or Prisma questions in here anytime.',
        senderId: alice.id,
      },
    ],
  });

  console.log('Seed complete: created demo users (alice@example.com / bob@example.com, password: password123).');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });