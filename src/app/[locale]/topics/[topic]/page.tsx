import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubscribeForm } from "@/components/subscribe-form";
import { TopicBrowser } from "@/components/topic-browser";
import { Link } from "@/i18n/navigation";
import { formatPostDate } from "@/lib/format";
import {
  countByTopic,
  isTopicId,
  SERIES_CATALOG,
  seriesPosts,
} from "@/lib/journal";
import { getPublishedPosts } from "@/lib/posts";
import { buildPageMetadata } from "@/seo";
import type { TopicId } from "@/lib/types";

type Props = {
  params: Promise<{ locale: string; topic: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, topic } = await params;
  if (!isTopicId(topic)) return {};
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "topics",
  });

  return buildPageMetadata({
    locale,
    path: `/topics/${topic}`,
    title: t(`items.${topic}.title`),
    description: t(`items.${topic}.description`),
  });
}

export default async function TopicPage({ params }: Props) {
  const { locale, topic } = await params;
  if (!isTopicId(topic)) notFound();
  setRequestLocale(locale as Locale);

  const t = await getTranslations("topics");
  const seriesT = await getTranslations("seriesPage");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const counts = countByTopic(posts);
  const inTopic = posts.filter((post) => post.topic === topic);
  const updated = inTopic[0]?.publishedAt;
  const series = SERIES_CATALOG.find((item) => item.topic === topic);
  const parts = series ? seriesPosts(posts, series.slug) : [];
  const prefix = loc === "fr" ? "/fr" : "";

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <div className="page-container py-16 sm:py-24">
        <p className="text-sm text-[var(--ink3)]">
          <Link href="/topics" className="hover:text-[var(--ink)]">
            {t("crumb")}
          </Link>
          <span> / </span>
          <span>{t(`items.${topic}.title`)}</span>
        </p>
        <h1 className="article-title mt-4 text-[var(--ink)]">
          {t(`items.${topic}.title`)}
        </h1>
        <p className="dek mt-4 max-w-2xl text-[var(--ink2)]">
          {t(`items.${topic}.description`)}
        </p>
        <p className="mt-4 font-mono text-[11px] text-[var(--ink3)]">
          {t("articles", { count: inTopic.length })}
          {series ? ` · ${t("oneSeries")}` : ""}
          {updated ? ` · ${t("updated", { date: formatPostDate(updated, loc) })}` : ""}
        </p>

        <div className="mt-10">
          <TopicBrowser
            topic={topic as TopicId}
            posts={inTopic}
            counts={counts}
            total={posts.length}
          />
        </div>

        {series && (
          <aside className="mt-12 rounded-2xl border border-[var(--line)] p-6">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[var(--ink3)] uppercase">
              {t("seriesInTopic")}
            </p>
            <h2 className="mt-2 font-display text-2xl text-[var(--ink)]">
              {seriesT(`items.${series.slug}.title`)}
            </h2>
            <p className="mt-2 text-sm text-[var(--ink2)]">
              {t("seriesMeta", {
                parts: series.draftPart,
                published: parts.length,
              })}
            </p>
            <Link
              href={`/series/${series.slug}`}
              className="mt-4 inline-flex text-sm font-semibold text-[var(--acc)]"
            >
              {t("readSeries")} →
            </Link>
          </aside>
        )}

        <div className="mt-12 grid gap-6 border-t border-[var(--line)] pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 className="font-display text-2xl text-[var(--ink)]">
              {t("subscribeTitle", { topic: t(`items.${topic}.title`) })}
            </h2>
            <div className="mt-4">
              <SubscribeForm id={`topic-${topic}-email`} />
            </div>
          </div>
          <a
            href={`${prefix}/topics/${topic}/feed.xml`}
            className="text-sm font-medium text-[var(--acc)]"
          >
            {t("rss")}
          </a>
        </div>
      </div>
    </main>
  );
}
