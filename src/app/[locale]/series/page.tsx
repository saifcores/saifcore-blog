import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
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
      <div className="page-container py-14 sm:py-20">
        <h1 className="article-title text-[var(--ink)]">{t("indexTitle")}</h1>
        <p className="dek mt-4 max-w-2xl text-[var(--ink2)]">{t("indexDek")}</p>
        <ul className="mt-10 space-y-4">
          {SERIES_CATALOG.map((series) => {
            const parts = seriesPosts(posts, series.slug);
            return (
              <li key={series.slug}>
                <Link
                  href={`/series/${series.slug}`}
                  className="block rounded-2xl border border-[var(--line)] p-6 hover:shadow-[var(--shadow)]"
                >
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
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
