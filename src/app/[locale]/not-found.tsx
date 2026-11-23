import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArticleRow } from "@/components/article-row";
import { OpenSearchButton } from "@/components/open-search-button";
import { Link } from "@/i18n/navigation";
import { startHerePosts } from "@/lib/journal";
import { getPublishedPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  const locale = await getLocale();
  const loc = locale === "fr" ? "fr" : "en";
  setRequestLocale(loc);
  const t = await getTranslations("notFound");
  const articles = await getTranslations("articles");
  const published = await getPublishedPosts(loc);
  const shelf = startHerePosts(published);
  const posts = (shelf.length > 0 ? shelf : published).slice(0, 3);

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <div className="page-container py-16 sm:py-24">
        <pre className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--code)] p-5 font-mono text-[13px] leading-relaxed text-[var(--ink)]">
          <span className="text-[var(--acc)]">{t("method")}</span>
          {" /articles/the-page-you-wanted\nHTTP/1.1 "}
          <span className="text-[var(--fail)]">{t("status")}</span>
          {"\n"}
          {t("retry")}
        </pre>
        <h1 className="mt-8 max-w-2xl font-display text-4xl text-[var(--ink)] sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-xl text-[var(--ink2)]">{t("body")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <OpenSearchButton className="btn-accent px-4 py-2.5 text-sm">
            {t("search")} ⌘K
          </OpenSearchButton>
          <Link href="/" className="btn-line px-4 py-2.5 text-sm">
            {t("home")}
          </Link>
        </div>
        <ul className="mt-10 max-w-xl">
          {posts.map((post, index) => (
            <li key={post.slug}>
              <ArticleRow
                post={post}
                locale={loc}
                variant="compact"
                index={index + 1}
                kindLabel={articles(`kinds.${post.kind}`)}
                minutesLabel={articles("minutesShort", {
                  count: post.readingMinutes,
                })}
              />
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
