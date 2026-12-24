import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ArticleCover } from "@/components/article-cover";
import { PageHeader } from "@/components/page-header";
import { Link } from "@/i18n/navigation";
import { SERIES_CATALOG, seriesPosts } from "@/lib/journal";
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
    namespace: "seriesPage",
  });

  return buildPageMetadata({
    locale,
    path: "/series",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function SeriesIndexPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("seriesPage");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <PageHeader title={t("indexTitle")} dek={t("indexDek")} />
      <div className="page-container py-12 sm:py-16">
        <ul className="grid gap-6">
          {SERIES_CATALOG.map((series) => {
            const parts = seriesPosts(posts, series.slug);
            const latest = parts[parts.length - 1];
            const percent = Math.round((parts.length / series.draftPart) * 100);
            return (
              <li key={series.slug}>
                <Link
                  href={`/series/${series.slug}`}
                  className="group grid overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] transition-[border-color,box-shadow] duration-300 hover:border-[var(--line2)] hover:shadow-[var(--shadow)] lg:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.15fr)]"
                >
                  {latest ? (
                    <ArticleCover
                      slug={latest.slug}
                      cover={latest.cover}
                      title={latest.title}
                      hideLabel
                      flush
                      className="h-full"
                    />
                  ) : (
                    <div className="min-h-40 bg-[var(--code)]" />
                  )}
                  <div className="flex flex-col justify-center p-6 sm:p-10">
                    <p className="eyebrow">
                      {t("kicker", { count: series.draftPart })}
                    </p>
                    <h2 className="h2 mt-3 text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
                      {t(`items.${series.slug}.title`)}
                    </h2>
                    <p className="mt-3 max-w-2xl text-[var(--ink2)]">
                      {t(`items.${series.slug}.description`)}
                    </p>
                    <div className="mt-6 max-w-sm">
                      <div className="flex items-center justify-between">
                        <span className="meta">
                          {t("progress", {
                            published: parts.length,
                            parts: series.draftPart,
                          })}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[var(--acc)] transition-transform group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </div>
                      <div
                        className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--line)]"
                        aria-hidden
                      >
                        <div
                          className="h-full rounded-full bg-[var(--acc)]"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
