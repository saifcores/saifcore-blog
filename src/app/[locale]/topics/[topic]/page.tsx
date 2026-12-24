import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Layers, Rss } from "lucide-react";
import { PageHeader } from "@/components/page-header";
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

  const topicTitle = t(`items.${topic}.title`);

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <PageHeader
        crumbs={[{ href: "/topics", label: t("crumb") }]}
        title={topicTitle}
        dek={t(`items.${topic}.description`)}
        meta={
          <>
            {t("articles", { count: inTopic.length })}
            {series ? ` · ${t("oneSeries")}` : ""}
            {updated
              ? ` · ${t("updated", { date: formatPostDate(updated, loc) })}`
              : ""}
          </>
        }
      />

      <div className="page-container py-10 sm:py-14">
        <TopicBrowser
          topic={topic as TopicId}
          posts={inTopic}
          counts={counts}
          total={posts.length}
        />

        {series && (
          <aside className="mt-14 flex flex-col gap-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <p className="eyebrow inline-flex items-center gap-2">
                <Layers className="h-3.5 w-3.5" aria-hidden />
                {t("seriesInTopic")}
              </p>
              <h2 className="h2 mt-3 text-[var(--ink)]">
                {seriesT(`items.${series.slug}.title`)}
              </h2>
              <p className="meta mt-2">
                {t("seriesMeta", {
                  parts: series.draftPart,
                  published: parts.length,
                })}
              </p>
            </div>
            <Link
              href={`/series/${series.slug}`}
              className="btn-line h-10 shrink-0 rounded-full px-4 text-sm"
            >
              {t("readSeries")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </aside>
        )}

        <div className="mt-14 grid gap-6 rounded-2xl border border-[var(--line)] p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 className="h2 text-[var(--ink)]">
              {t("subscribeTitle", { topic: topicTitle })}
            </h2>
            <div className="mt-5">
              <SubscribeForm id={`topic-${topic}-email`} />
            </div>
          </div>
          <a
            href={`${prefix}/topics/${topic}/feed.xml`}
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--acc)]"
          >
            <Rss className="h-4 w-4" aria-hidden />
            {t("rss")}
          </a>
        </div>
      </div>
    </main>
  );
}
