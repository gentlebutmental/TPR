'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ArticleForm from '@/components/admin/ArticleForm';

export default function EditArticlePage({ params }) {
  // In Next 14 params is sync; using `use(...)` would be for Promise.
  const { id } = params;
  return (
    <div className="min-h-screen bg-navy text-[#F3F4F6]">
      <div className="border-b border-gold-soft bg-navy-deep">
        <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-3 md:px-6 md:py-4">
          <Link href="/admin/articles" className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-secondary hover:text-gold md:text-xs">
            <ArrowLeft className="h-3 w-3" /> All articles
          </Link>
          <span className="h-5 w-px bg-gold-soft" />
          <h1 className="font-serif text-base font-bold md:text-xl">Edit article</h1>
          <span className="ml-auto border border-gold-soft bg-[#BF9B30]/10 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold md:text-[10px]">
            Prototype · localStorage
          </span>
        </div>
      </div>
      <ArticleForm mode="edit" articleId={id} />
    </div>
  );
}
