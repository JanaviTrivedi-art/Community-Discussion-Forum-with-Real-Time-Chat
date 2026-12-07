'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { apiFetch, PostSummary } from '@/lib/api';
import { AuthUser, getUser } from '@/lib/auth';

const CATEGORIES = ['General', 'Study Group', 'Q&A', 'Showcase', 'Help'];

export default function CreateDiscussionPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setUser(getUser());
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Please enter a title of at least 3 characters.');
      return;
    }
    if (content.trim().length < 5) {
      setError('Please enter discussion details (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const created = await apiFetch<PostSummary>('/posts', {
        method: 'POST',
        body: JSON.stringify({ title, content, category }),
      });
      router.push(`/posts/${created.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish discussion.');
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center">
        <h1 className="text-xl font-bold text-[#1C1917]">Sign in to create a discussion</h1>
        <p className="mt-2 text-sm text-[#57534E]">
          You need an account to publish new threads in Campus Connect.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#115E59]"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#EAE2D6] bg-white p-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">Start a New Discussion</h1>
          <p className="mt-1 text-sm text-[#57534E]">
            Share a question, study group invite, or project update with the community.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">Title</label>
          <input
            type="text"
            required
            maxLength={150}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What would you like to discuss?"
            className="w-full rounded-xl border border-[#EAE2D6] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E]"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">Topic</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-[#EAE2D6] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-[#1C1917]">Details</label>
          <textarea
            required
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Provide helpful context so others can reply..."
            className="w-full rounded-xl border border-[#EAE2D6] px-3.5 py-2.5 text-sm outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Link
            href="/"
            className="rounded-xl border border-[#EAE2D6] px-4 py-2 text-sm font-medium text-[#57534E] hover:bg-[#F5EFE6]"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
          >
            {submitting ? 'Publishing...' : 'Publish Discussion'}
          </button>
        </div>
      </form>
    </div>
  );
}