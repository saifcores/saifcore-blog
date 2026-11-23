import { getTranslations } from "next-intl/server";
import { ArticleRow } from "@/components/article-row";
import { Link } from "@/i18n/navigation";
import { getPublishedPosts } from "@/lib/posts";
import type { PostMeta } from "@/lib/types";

type Props = {
  post: PostMeta;
  locale: "en" | "fr";
};

export async function UnpublishedArticle({ post, locale }: Props) {
  const t = await getTranslations("unpublished");
  const tArticles = await getTranslations("articles");
  const topics = await getTranslations("topics.items");
  const published = (await getPublishedPosts(locale)).slice(0, 3);

  return (
    <main
      id="main-content"
      className="flex-1 pb-16 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
      tabIndex={-1}
    >
      <article className="page-container py-12 sm:py-16">
        <Link
          href="/"
          className="text-sm font-medium text-[var(--ink3)] transition hover:text-[var(--ink)]"
        >
          {tArticles("backToArticles")}
        </Link>
        <p className="mt-8 font-mono text-[11px] tracking-[0.16em] text-[var(--ink3)] uppercase">
          {t("kicker")}
        </p>
        <h1 className="article-title mt-4 max-w-[68ch] text-[var(--ink)]">
          {post.title}
        </h1>
        <p className="dek mt-5 max-w-[68ch] text-[var(--ink2)]">{post.excerpt}</p>
        <p className="mt-6 max-w-[68ch] text-[var(--ink2)]">{t("body")}</p>
      </article>

      {published.length > 0 && (
        <section className="border-t border-[var(--line)]">
          <div className="page-container py-12 sm:py-16">
            <h2 className="font-display text-2xl text-[var(--ink)]">
              {t("readPublished")}
            </h2>
            <div className="mt-4 max-w-2xl">
              {published.map((item) => (
                <ArticleRow
                  key={item.slug}
                  post={item}
                  locale={locale}
                  kindLabel={tArticles(`kinds.${item.kind}`)}
                  topicLabel={
                    item.topic ? topics(`${item.topic}.title`) : undefined
                  }
                  minutesLabel={tArticles("minutes", {
                    count: item.readingMinutes,
                  })}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
