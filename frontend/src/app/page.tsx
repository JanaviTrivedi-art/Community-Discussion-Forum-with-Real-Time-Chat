'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PlusCircle, Search } from 'lucide-react';
import PostCard from '@/components/PostCard';
import { apiFetch, PostSummary } from '@/lib/api';
import { AuthUser, getUser } from '@/lib/auth';

const CATEGORIES = ['All', 'General', 'Study Group', 'Q&A', 'Showcase', 'Help'];

export default function HomePage() {
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setUser(getUser());
    const syncUser = () => setUser(getUser());
    window.addEventListener('auth-change', syncUser);
    return () => window.removeEventListener('auth-change', syncUser);
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams();
        if (selectedCategory !== 'All') params.set('category', selectedCategory);
        if (search.trim()) params.set('search', search.trim());
        const query = params.toString() ? `?${params.toString()}` : '';
        const data = await apiFetch<PostSummary[]>(`/posts${query}`);
        if (active) setPosts(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load discussions.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE2D6] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full bg-[#FFF0ED] px-3 py-0.5 text-xs font-semibold text-[#E05A47]">
            Campus Connect
          </span>
          <h1 className="mt-2 text-2xl font-bold text-[#1C1917]">Community Discussions</h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Ask questions, organize study groups, and connect in real-time chat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {user ? (
            <Link
              href="/create"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#115E59]"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Discussion</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-[#0F766E] px-4 py-2 text-sm font-semibold text-[#0F766E] transition hover:bg-[#CCFBF1]/40"
            >
              Sign in to post
            </Link>
          )}
        </div>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#78716C]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search discussions by title, topic, or keyword..."
          className="w-full rounded-xl border border-[#EAE2D6] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#0F766E]"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-[200px_1fr]">
        <aside className="flex flex-wrap gap-1.5 md:flex-col md:space-y-1 md:gap-0">
          <div className="w-full px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-[#78716C]">
            Topics
          </div>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-xl px-3.5 py-2 text-left text-sm font-medium transition md:w-full ${
                selectedCategory === cat
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-white text-[#57534E] hover:bg-[#F5EFE6] md:bg-transparent md:hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </aside>

        <section className="space-y-3">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center text-sm text-[#78716C]">
              Loading discussions...
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center text-sm text-[#78716C]">
              No discussions matched your filter.{' '}
              {user && (
                <Link href="/create" className="font-semibold text-[#0F766E] hover:underline">
                  Start a new discussion
                </Link>
              )}
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </section>
      </div>
    </div>
  );
}