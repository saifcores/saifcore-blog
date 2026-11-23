import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArticleCover } from "@/components/article-cover";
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
      <div className="page-container py-16 sm:py-24">
        <h1 className="article-title text-[var(--ink)]">{t("indexTitle")}</h1>
        <p className="dek mt-4 max-w-2xl text-[var(--ink2)]">{t("indexDek")}</p>
        <ul className="mt-10 grid gap-6">
          {SERIES_CATALOG.map((series) => {
            const parts = seriesPosts(posts, series.slug);
            const latest = parts[parts.length - 1];
            return (
              <li key={series.slug}>
                <Link
                  href={`/series/${series.slug}`}
                  className="grid overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--line2)] lg:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.15fr)]"
                >
                  {latest ? (
                    <ArticleCover
                      slug={latest.slug}
                      cover={latest.cover}
                      title={latest.title}
                      hideLabel
                      flush
                    />
                  ) : (
                    <div className="min-h-40 bg-[var(--bg-code)]" />
                  )}
                  <div className="flex flex-col justify-center p-6 sm:p-8">
                    <p className="font-mono text-[11px] text-[var(--ink3)]">
                      {t("kicker", { count: series.draftPart })}
                    </p>
                    <h2 className="mt-2 font-display text-3xl text-[var(--ink)]">
                      {t(`items.${series.slug}.title`)}
                    </h2>
                    <p className="mt-3 max-w-2xl text-[var(--ink2)]">
                      {t(`items.${series.slug}.description`)}
                    </p>
                    <p className="mt-4 font-mono text-[11px] text-[var(--acc)]">
                      {parts.length} / {series.draftPart}
                    </p>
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
