import { Facebook, ThumbsUp, MessageCircle, Share2, PlayCircle } from "lucide-react";

const formatNum = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return String(n);
};

export default function FacebookCard({ post }) {
  return (
    <div className="card-km flex flex-col overflow-hidden">
      <div className="relative aspect-[16/9] overflow-hidden bg-navy-deep">
        <img
          src={post.image}
          alt={post.title}
          className="card-img-zoom h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1120]/60 to-transparent" />
        {post.type === "video" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <PlayCircle className="h-14 w-14 text-white/95 drop-shadow-lg" strokeWidth={1.2} />
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 border border-gold-soft bg-[#0B1120]/85 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gold backdrop-blur">
          <Facebook className="h-3 w-3 text-[#1877F2]" fill="currentColor" strokeWidth={0} />
          {post.type === "video" ? "Live / Video" : "Post"}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="font-serif text-base font-semibold leading-snug text-[#F3F4F6]">
          {post.title}
        </p>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-km">{post.timeAgo}</div>
        <div className="mt-auto flex items-center justify-between border-t border-gold-soft pt-3 text-xs text-secondary">
          <div className="flex items-center gap-1.5">
            <ThumbsUp className="h-3.5 w-3.5 text-gold" />
            <span>{formatNum(post.likes)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5 text-gold" />
            <span>{formatNum(post.comments)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Share2 className="h-3.5 w-3.5 text-gold" />
            <span>{formatNum(post.shares)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
