'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Bell,
  LogIn,
  LogOut,
  MessageSquare,
  MessagesSquare,
  PlusCircle,
  UserCircle2,
} from 'lucide-react';
import { apiFetch, NotificationsResponse } from '@/lib/api';
import { AuthUser, clearAuth, getToken, getUser } from '@/lib/auth';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const syncUserAndNotifications = () => {
    const currentUser = getUser();
    setUser(currentUser);
    if (currentUser && getToken()) {
      apiFetch<NotificationsResponse>('/notifications')
        .then((res) => setUnreadCount(res.unreadCount))
        .catch(() => setUnreadCount(0));
    } else {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    syncUserAndNotifications();
    window.addEventListener('auth-change', syncUserAndNotifications);
    window.addEventListener('notifications-change', syncUserAndNotifications);
    return () => {
      window.removeEventListener('auth-change', syncUserAndNotifications);
      window.removeEventListener('notifications-change', syncUserAndNotifications);
    };
  }, [pathname]);

  const handleLogout = () => {
    clearAuth();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-20 border-b border-[#EAE2D6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-5">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-[#1C1917]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm">
              <MessagesSquare className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <div className="text-base font-bold text-[#1C1917]">Campus Connect</div>
              <div className="text-[11px] font-medium text-[#E05A47]">
                Forum &amp; Real-Time Chat
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 text-sm font-medium">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 transition ${
                pathname === '/' || pathname.startsWith('/posts')
                  ? 'bg-[#CCFBF1] text-[#0F766E]'
                  : 'text-[#57534E] hover:bg-[#F5EFE6]'
              }`}
            >
              Feed
            </Link>
            <Link
              href="/create"
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                pathname === '/create'
                  ? 'bg-[#CCFBF1] text-[#0F766E]'
                  : 'text-[#57534E] hover:bg-[#F5EFE6]'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Create</span>
            </Link>
            <Link
              href="/chat"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                pathname.startsWith('/chat')
                  ? 'bg-[#CCFBF1] text-[#0F766E]'
                  : 'text-[#57534E] hover:bg-[#F5EFE6]'
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>Chat</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link
                href="/notifications"
                aria-label="Notifications"
                className={`relative rounded-lg p-2 transition ${
                  pathname === '/notifications'
                    ? 'bg-[#CCFBF1] text-[#0F766E]'
                    : 'text-[#57534E] hover:bg-[#F5EFE6]'
                }`}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E05A47] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <Link
                href="/profile"
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                  pathname === '/profile'
                    ? 'bg-[#CCFBF1] text-[#0F766E]'
                    : 'text-[#1C1917] hover:bg-[#F5EFE6]'
                }`}
              >
                <UserCircle2 className="h-4 w-4 text-[#0F766E]" />
                <span className="hidden sm:inline">{user.name}</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-[#EAE2D6] px-3 py-1.5 text-sm font-medium text-[#57534E] transition hover:bg-[#F5EFE6]"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}