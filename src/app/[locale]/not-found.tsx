import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArrowLeft, Search } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { OpenSearchButton } from "@/components/open-search-button";
import { ShortcutLabel } from "@/components/shortcut-label";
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
  const home = await getTranslations("home");
  const articles = await getTranslations("articles");
  const topics = await getTranslations("topics.items");
  const published = await getPublishedPosts(loc);
  const shelf = startHerePosts(published);
  const posts = (shelf.length > 0 ? shelf : published).slice(0, 3);

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <div className="page-container grid gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <pre className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--code)] p-5 font-mono text-[13px] leading-relaxed text-slate-300">
            <span className="text-sky-400">{t("method")}</span>
            {" /articles/the-page-you-wanted\nHTTP/1.1 "}
            <span className="text-red-400">{t("status")}</span>
            {"\n"}
            <span className="text-slate-500">{t("retry")}</span>
          </pre>
          <h1 className="display mt-10 max-w-2xl text-[var(--ink)]">
            {t("title")}
          </h1>
          <p className="dek mt-5 max-w-xl text-[var(--ink2)]">{t("body")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <OpenSearchButton className="btn-accent h-11 rounded-full px-5 text-sm">
              <Search className="h-4 w-4" aria-hidden />
              {t("search")}
              <kbd className="ml-1 rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px]">
                <ShortcutLabel />
              </kbd>
            </OpenSearchButton>
            <Link href="/" className="btn-line h-11 rounded-full px-5 text-sm">
              <ArrowLeft className="h-4 w-4" aria-hidden />
              {t("home")}
            </Link>
          </div>
        </div>

        {posts.length > 0 ? (
          <section
            aria-labelledby="not-found-shelf"
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 lg:self-end"
          >
            <h2 id="not-found-shelf" className="eyebrow">
              {home("startHere")}
            </h2>
            <div className="mt-5 space-y-5">
              {posts.map((post) => (
                <ArticleCard
                  key={post.slug}
                  post={post}
                  locale={loc}
                  variant="compact"
                  heading="h3"
                  kindLabel={articles(`kinds.${post.kind}`)}
                  topicLabel={
                    post.topic ? topics(`${post.topic}.title`) : undefined
                  }
                  minutesLabel={articles("minutes", {
                    count: post.readingMinutes,
                  })}
                  readMoreLabel={articles("readMore")}
                />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
