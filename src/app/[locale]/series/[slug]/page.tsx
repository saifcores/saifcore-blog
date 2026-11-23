import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { SubscribeForm } from "@/components/subscribe-form";
import { Link } from "@/i18n/navigation";
import { seriesDefinition, seriesPosts } from "@/lib/journal";
import { getPublishedPosts } from "@/lib/posts";
import { buildPageMetadata } from "@/seo";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const series = seriesDefinition(slug);
  if (!series) return {};
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "seriesPage",
  });

  return buildPageMetadata({
    locale,
    path: `/series/${slug}`,
    title: t(`items.${slug}.title`),
    description: t(`items.${slug}.description`),
  });
}

export default async function SeriesPage({ params }: Props) {
  const { locale, slug } = await params;
  const series = seriesDefinition(slug);
  if (!series) notFound();
  setRequestLocale(locale as Locale);

  const t = await getTranslations("seriesPage");
  const articles = await getTranslations("articles");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const parts = seriesPosts(posts, slug);
  const draftAlreadyPublished = parts.some(
    (post) => post.seriesPart === series.draftPart,
  );

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <div className="page-container py-16 sm:py-24">
        <p className="text-sm text-[var(--ink3)]">
          <Link href="/series" className="hover:text-[var(--ink)]">
            {t("indexTitle")}
          </Link>
        </p>
        <p className="mt-6 font-mono text-[11px] tracking-[0.14em] text-[var(--ink3)] uppercase">
          {t("kicker", { count: series.draftPart })}
        </p>
        <h1 className="article-title mt-3 text-[var(--ink)]">
          {t(`items.${slug}.title`)}
        </h1>
        <p className="dek mt-4 max-w-2xl text-[var(--ink2)]">
          {t(`items.${slug}.description`)}
        </p>
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {parts.map((post) => (
            <ArticleCard
              key={post.slug}
              post={post}
              locale={loc}
              kindLabel={t("partLabel", { part: post.seriesPart ?? 0 })}
              topicLabel={articles(`kinds.${post.kind}`)}
              minutesLabel={articles("minutes", { count: post.readingMinutes })}
              readMoreLabel={articles("readMore")}
            />
          ))}
        </div>
        {!draftAlreadyPublished && (
          <p className="mt-8 max-w-xl text-sm text-[var(--ink3)]">
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase">
              {t("partLabel", { part: series.draftPart })}
            </span>
            <span className="mt-2 block">{t("draft")}</span>
          </p>
        )}
        <div className="mt-10 max-w-md">
          <SubscribeForm id="series-email" showHint />
        </div>
      </div>
    </main>
  );
}
