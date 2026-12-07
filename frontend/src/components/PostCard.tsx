import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { PostSummary } from '@/lib/api';

const CATEGORY_STYLES: Record<string, string> = {
  General: 'bg-[#F5EFE6] text-[#57534E]',
  'Study Group': 'bg-[#CCFBF1] text-[#0F766E]',
  'Q&A': 'bg-[#FFF0ED] text-[#C2410C]',
  Showcase: 'bg-[#E0F2FE] text-[#0369A1]',
  Help: 'bg-[#FFE4E6] text-[#BE123C]',
};

export default function PostCard({ post }: { post: PostSummary }) {
  const badgeStyle = CATEGORY_STYLES[post.category] || 'bg-[#F5EFE6] text-[#57534E]';
  const createdDate = new Date(post.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const initial = post.author.name.charAt(0).toUpperCase();

  return (
    <Link
      href={`/posts/${post.id}`}
      className="block rounded-2xl border border-[#EAE2D6] bg-white p-5 transition hover:border-[#0F766E]/50 hover:shadow-sm"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${badgeStyle}`}>
          {post.category}
        </span>
        <span className="text-xs text-[#78716C]">{createdDate}</span>
      </div>

      <h2 className="mb-1.5 text-lg font-semibold text-[#1C1917]">{post.title}</h2>
      <p className="mb-4 line-clamp-2 text-sm text-[#57534E]">{post.content}</p>

      <div className="flex items-center justify-between text-xs text-[#78716C]">
        <span className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF0ED] font-semibold text-[#E05A47]">
            {initial}
          </span>
          <strong className="font-medium text-[#1C1917]">{post.author.name}</strong>
        </span>
        <span className="flex items-center gap-1 font-semibold text-[#0F766E]">
          <MessageCircle className="h-3.5 w-3.5" />
          {post._count.comments} {post._count.comments === 1 ? 'reply' : 'replies'}
        </span>
      </div>
    </Link>
  );
}