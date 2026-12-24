import Link from "next/link";
import { Plus } from "lucide-react";
import { ArticleList } from "@/components/admin/article-list";
import { ContentStoreBanner } from "@/components/admin/content-store-banner";
import { getAllAdminPosts } from "@/lib/posts-admin";

export default async function AdminDashboardPage() {
  const posts = await getAllAdminPosts();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Content</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            Articles
          </h1>
          <p className="mt-1 text-sm text-[var(--ink2)]">
            Manage MDX content for English and French locales.
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="btn-accent h-10 rounded-xl px-4 text-sm"
        >
          <Plus className="h-4 w-4" aria-hidden />
          New article
        </Link>
      </div>

      <ContentStoreBanner />
      <ArticleList posts={posts} />
    </div>
  );
}
