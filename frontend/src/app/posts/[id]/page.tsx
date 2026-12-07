'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { apiFetch, PostDetail } from '@/lib/api';
import { AuthUser, getUser } from '@/lib/auth';

export default function PostDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  const loadPost = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<PostDetail>(`/posts/${params.id}`);
      setPost(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load post.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setUser(getUser());
    loadPost();
  }, [params.id]);

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;

    setSubmitting(true);
    setError('');
    try {
      await apiFetch(`/posts/${params.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: reply }),
      });
      setReply('');
      await loadPost();
      window.dispatchEvent(new Event('notifications-change'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add reply.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await apiFetch(`/posts/${params.id}`, { method: 'DELETE' });
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete post.');
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#EAE2D6] bg-white p-8 text-center text-sm text-[#78716C]">
        Loading discussion...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="space-y-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E]">
          <ArrowLeft className="h-4 w-4" /> Back to feed
        </Link>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error || 'Discussion not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <article className="rounded-2xl border border-[#EAE2D6] bg-white p-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="rounded-full bg-[#FFF0ED] px-3 py-0.5 text-xs font-semibold text-[#E05A47]">
            {post.category}
          </span>
          {user?.id === post.authorId && (
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>

        <h1 className="mb-2 text-2xl font-bold text-[#1C1917]">{post.title}</h1>
        <p className="mb-4 text-xs text-[#78716C]">
          Posted by <strong className="text-[#1C1917]">{post.author.name}</strong> on{' '}
          {new Date(post.createdAt).toLocaleString()}
        </p>
        <p className="whitespace-pre-line text-sm leading-relaxed text-[#292524]">{post.content}</p>
      </article>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#1C1917]">
          Replies ({post.comments.length})
        </h2>

        {post.comments.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-6 text-sm text-[#78716C]">
            No replies yet. Share your thoughts below!
          </div>
        ) : (
          <div className="space-y-3">
            {post.comments.map((comment) => (
              <div
                key={comment.id}
                className="rounded-2xl border border-[#EAE2D6] bg-white p-4"
              >
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#78716C]">
                  <strong className="text-[#1C1917]">{comment.author.name}</strong>
                  <span>{new Date(comment.createdAt).toLocaleString()}</span>
                </div>
                <p className="whitespace-pre-line text-sm text-[#292524]">{comment.content}</p>
              </div>
            ))}
          </div>
        )}

        {user ? (
          <form
            onSubmit={handleAddComment}
            className="space-y-3 rounded-2xl border border-[#EAE2D6] bg-white p-5"
          >
            <label className="block text-sm font-semibold text-[#1C1917]">Add a Reply</label>
            <textarea
              required
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder="Write a helpful reply..."
              className="w-full rounded-xl border border-[#EAE2D6] px-3.5 py-2 text-sm outline-none focus:border-[#0F766E]"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#115E59] disabled:opacity-50"
              >
                {submitting ? 'Posting...' : 'Post Reply'}
              </button>
            </div>
          </form>
        ) : (
          <div className="rounded-2xl border border-[#EAE2D6] bg-white p-4 text-sm text-[#57534E]">
            <Link href="/login" className="font-semibold text-[#0F766E] hover:underline">
              Sign in
            </Link>{' '}
            to reply to this discussion.
          </div>
        )}
      </section>
    </div>
  );
}