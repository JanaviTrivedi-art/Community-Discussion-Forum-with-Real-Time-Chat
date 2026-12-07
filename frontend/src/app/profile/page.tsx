'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch, ProfileData } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hasToken, setHasToken] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setHasToken(false);
      setLoading(false);
      return;
    }

    apiFetch<ProfileData>('/profile')
      .then((data) => setProfile(data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'Failed to load profile.'),
      )
      .finally(() => setLoading(false));
  }, []);

  if (!hasToken) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-[#1C1917]">Sign in to view your profile</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          See your Campus Connect discussions, replies, and activity stats.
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

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center text-sm text-[#78716C]">
        Loading profile...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        {error || 'Profile unavailable.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#EAE2D6] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CCFBF1] text-xl font-bold text-[#0F766E]">
              {profile.user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1C1917]">{profile.user.name}</h1>
              <p className="text-sm text-[#57534E]">{profile.user.email}</p>
            </div>
          </div>

          <span className="rounded-full bg-[#FFF0ED] px-3 py-1 text-xs font-semibold text-[#E05A47]">
            Member since {new Date(profile.user.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#FBF7F0] p-4">
            <div className="text-xs font-medium text-[#78716C]">Discussions Started</div>
            <div className="mt-1 text-2xl font-bold text-[#0F766E]">
              {profile.stats.postsCount}
            </div>
          </div>
          <div className="rounded-xl bg-[#FBF7F0] p-4">
            <div className="text-xs font-medium text-[#78716C]">Replies Posted</div>
            <div className="mt-1 text-2xl font-bold text-[#E05A47]">
              {profile.stats.commentsCount}
            </div>
          </div>
          <div className="rounded-xl bg-[#FBF7F0] p-4">
            <div className="text-xs font-medium text-[#78716C]">Chat Messages</div>
            <div className="mt-1 text-2xl font-bold text-[#1C1917]">
              {profile.stats.messagesCount}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1C1917]">Your Discussions</h2>
          <Link href="/create" className="text-sm font-semibold text-[#0F766E] hover:underline">
            + New Discussion
          </Link>
        </div>

        {profile.posts.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-6 text-sm text-[#78716C]">
            You have not created any discussions yet.
          </div>
        ) : (
          profile.posts.map((post) => (
            <Link
              key={post.id}
              href={`/posts/${post.id}`}
              className="flex items-center justify-between rounded-2xl border border-[#EAE2D6] bg-white p-4 transition hover:border-[#0F766E]/50"
            >
              <div>
                <span className="text-xs font-semibold text-[#E05A47]">{post.category}</span>
                <div className="font-semibold text-[#1C1917]">{post.title}</div>
              </div>
              <span className="text-xs font-medium text-[#0F766E]">
                {post._count.comments} replies
              </span>
            </Link>
          ))
        )}
      </section>
    </div>
  );
}