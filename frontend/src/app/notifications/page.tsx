'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { apiFetch, NotificationItem, NotificationsResponse } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasToken, setHasToken] = useState(true);

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<NotificationsResponse>('/notifications');
      setItems(data.items);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      setHasToken(false);
      setLoading(false);
      return;
    }
    loadNotifications();
  }, []);

  const handleMarkRead = async () => {
    try {
      await apiFetch('/notifications/read', { method: 'PATCH' });
      await loadNotifications();
      window.dispatchEvent(new Event('notifications-change'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not mark notifications read.');
    }
  };

  if (!hasToken) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-[#1C1917]">Sign in to view notifications</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          See when classmates reply to your discussions.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE2D6] bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0ED] text-[#E05A47]">
            <Bell className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[#1C1917]">Notifications</h1>
            <p className="text-xs text-[#57534E]">
              {unreadCount > 0 ? `${unreadCount} unread update(s)` : 'All caught up'}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkRead}
            className="flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59]"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center text-sm text-[#78716C]">
          Loading notifications...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center text-sm text-[#78716C]">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-4 rounded-2xl border p-4 ${
                item.read
                  ? 'border-[#EAE2D6] bg-white'
                  : 'border-[#F5C2B8] bg-[#FFF8F6]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  {!item.read && <span className="h-2 w-2 rounded-full bg-[#E05A47]" />}
                  <p className="text-sm font-medium text-[#1C1917]">{item.message}</p>
                </div>
                <span className="mt-1 block text-xs text-[#78716C]">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>

              {item.link && (
                <Link
                  href={item.link}
                  className="shrink-0 rounded-lg border border-[#0F766E]/30 px-3 py-1.5 text-xs font-semibold text-[#0F766E] hover:bg-[#CCFBF1]/40"
                >
                  Open
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}