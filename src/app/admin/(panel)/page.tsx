import Link from "next/link";
import { ArticleList } from "@/components/admin/article-list";
import { ContentStoreBanner } from "@/components/admin/content-store-banner";
import { getAllAdminPosts } from "@/lib/posts-admin";

export default async function AdminDashboardPage() {
  const posts = await getAllAdminPosts();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Articles
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage MDX content for English and French locales.
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="btn-primary inline-flex rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          New article
        </Link>
      </div>

      <ContentStoreBanner />
      <ArticleList posts={posts} />
    </div>
  );
}
