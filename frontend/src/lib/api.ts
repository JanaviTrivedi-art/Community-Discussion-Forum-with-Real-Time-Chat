import { getToken } from './auth';

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
).replace(/\/+$/, '');

export const SOCKET_URL = (
  process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000'
).replace(/\/+$/, '');

export interface HealthStatus {
  status: string;
  service: string;
  mode: 'demo' | 'postgres';
  databaseConnected: boolean;
}

export interface PostSummary {
  id: number;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  author: {
    id: number;
    name: string;
  };
  _count: {
    comments: number;
  };
}

export interface CommentItem {
  id: number;
  content: string;
  createdAt: string;
  author: {
    id: number;
    name: string;
  };
}

export interface PostDetail {
  id: number;
  title: string;
  content: string;
  category: string;
  createdAt: string;
  authorId: number;
  author: {
    id: number;
    name: string;
  };
  comments: CommentItem[];
}

export interface ChatMessageItem {
  id: number;
  room: string;
  content: string;
  createdAt: string;
  sender: {
    id: number;
    name: string;
  };
}

export interface ProfileData {
  user: {
    id: number;
    name: string;
    email: string;
    createdAt: string;
  };
  stats: {
    postsCount: number;
    commentsCount: number;
    messagesCount: number;
  };
  posts: Array<{
    id: number;
    title: string;
    category: string;
    createdAt: string;
    _count: { comments: number };
  }>;
}

export interface NotificationItem {
  id: number;
  message: string;
  link: string | null;
  read: boolean;
  createdAt: string;
}

export interface NotificationsResponse {
  unreadCount: number;
  items: NotificationItem[];
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = 'Something went wrong.';
    try {
      const body = await res.json();
      if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      } else if (body.message) {
        message = body.message;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON responses
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}