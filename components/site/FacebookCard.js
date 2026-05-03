import { Facebook, ThumbsUp, MessageCircle, Share2, PlayCircle } from "lucide-react";

const formatNum = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return String(n);
};

export default function FacebookCard({ post }) {
  return (
    <div className="flex flex-col overflow-hidden bg-navy-card transition-colors hover:bg-[#2a4368]">
      <div className="relative aspect-[16/9] overflow-hidden bg-[#142035]">
        <img
          src={post.image}
          alt={post.title}
          className="h-full w-full object-cover"
        />
        {post.type === "video" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <PlayCircle className="h-14 w-14 text-white drop-shadow-lg" strokeWidth={1.2} />
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-1.5 bg-[#1877F2] px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
          <Facebook className="h-3 w-3" fill="currentColor" strokeWidth={0} />
          {post.type === "video" ? "Live / Video" : "Post"}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <p className="font-serif text-base font-semibold leading-snug text-zinc-50">
          {post.title}
        </p>
        <div className="text-[11px] text-zinc-400">{post.timeAgo}</div>
        <div className="mt-auto flex items-center justify-between border-t border-[#2d4267] pt-3 text-xs text-zinc-300">
          <div className="flex items-center gap-1.5">
            <ThumbsUp className="h-3.5 w-3.5 text-[#C9A961]" />
            <span>{formatNum(post.likes)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5 text-[#C9A961]" />
            <span>{formatNum(post.comments)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Share2 className="h-3.5 w-3.5 text-[#C9A961]" />
            <span>{formatNum(post.shares)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
