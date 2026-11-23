import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArticleCard } from "@/components/article-card";
import { featuredPost } from "@/lib/journal";
import { getPublishedPosts } from "@/lib/posts";
import { buildPageMetadata } from "@/seo";

type Props = {
  params: Promise<{ locale: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "home",
  });

  return buildPageMetadata({
    locale,
    path: "/",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("home");
  const articles = await getTranslations("articles");
  const topics = await getTranslations("topics.items");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const lead = featuredPost(posts);

  return (
    <main
      id="main-content"
      className="flex-1 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
      tabIndex={-1}
    >
      <h1 className="sr-only">{t("title")}</h1>
      <section className="page-container py-8 sm:py-10">
        {posts.length === 0 ? (
          <p className="text-sm text-[var(--ink3)]">{t("empty")}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post, index) => (
              <ArticleCard
                key={post.slug}
                post={post}
                locale={loc}
                heading="h2"
                priority={index < 4}
                featured={post.slug === lead?.slug}
                kindLabel={articles(`kinds.${post.kind}`)}
                topicLabel={
                  post.topic ? topics(`${post.topic}.title`) : undefined
                }
                minutesLabel={articles("minutes", {
                  count: post.readingMinutes,
                })}
                readMoreLabel={articles("readMore")}
                authorLabel={articles("author")}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
