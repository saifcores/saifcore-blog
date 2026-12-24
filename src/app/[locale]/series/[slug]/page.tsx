import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { PageHeader } from "@/components/page-header";
import { SubscribeForm } from "@/components/subscribe-form";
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

  const percent = Math.round((parts.length / series.draftPart) * 100);

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <PageHeader
        crumbs={[{ href: "/series", label: t("indexTitle") }]}
        eyebrow={t("kicker", { count: series.draftPart })}
        title={t(`items.${slug}.title`)}
        dek={t(`items.${slug}.description`)}
      >
        <div className="max-w-sm">
          <p className="meta">
            {t("progress", {
              published: parts.length,
              parts: series.draftPart,
            })}
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={series.draftPart}
            aria-valuenow={parts.length}
            aria-label={t("progress", {
              published: parts.length,
              parts: series.draftPart,
            })}
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--line)]"
          >
            <div
              className="h-full rounded-full bg-[var(--acc)]"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </PageHeader>

      <div className="page-container grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <ol className="relative space-y-4">
          {parts.map((post) => (
            <li key={post.slug} className="relative flex gap-4 sm:gap-6">
              <span
                className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--acc)] bg-[color-mix(in_srgb,var(--acc)_10%,transparent)] font-mono text-xs text-[var(--acc)]"
                aria-hidden
              >
                {String(post.seriesPart ?? 0).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
                <ArticleCard
                  post={post}
                  locale={loc}
                  variant="compact"
                  kindLabel={t("partLabel", { part: post.seriesPart ?? 0 })}
                  minutesLabel={articles("minutes", {
                    count: post.readingMinutes,
                  })}
                  readMoreLabel={articles("readMore")}
                />
              </div>
            </li>
          ))}
          {!draftAlreadyPublished && (
            <li className="relative flex gap-4 sm:gap-6">
              <span
                className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-dashed border-[var(--line2)] font-mono text-xs text-[var(--ink3)]"
                aria-hidden
              >
                {String(series.draftPart).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1 rounded-2xl border border-dashed border-[var(--line2)] p-5">
                <p className="eyebrow">
                  {t("partLabel", { part: series.draftPart })}
                </p>
                <p className="mt-2 text-sm text-[var(--ink2)]">{t("draft")}</p>
              </div>
            </li>
          )}
        </ol>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
              {t("followTitle")}
            </h2>
            <p className="mt-2 text-sm text-[var(--ink2)]">{t("followBody")}</p>
            <div className="mt-5">
              <SubscribeForm id="series-email" showHint />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
