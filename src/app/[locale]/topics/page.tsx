import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { countByTopic, TOPIC_IDS } from "@/lib/journal";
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
    namespace: "topics",
  });

  return buildPageMetadata({
    locale,
    path: "/topics",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function TopicsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("topics");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const counts = countByTopic(posts);

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <div className="page-container py-14 sm:py-20">
        <h1 className="article-title text-[var(--ink)]">{t("indexTitle")}</h1>
        <p className="dek mt-4 max-w-2xl text-[var(--ink2)]">{t("indexDek")}</p>
        <ul className="mt-10 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {TOPIC_IDS.map((topic) => (
            <li key={topic}>
              <Link
                href={`/topics/${topic}`}
                className="grid gap-2 py-6 sm:grid-cols-[12rem_1fr_auto] sm:items-baseline sm:gap-8"
              >
                <span className="font-medium text-[var(--ink)]">
                  {t(`items.${topic}.title`)}
                </span>
                <span className="text-sm leading-relaxed text-[var(--ink2)]">
                  {t(`items.${topic}.description`)}
                </span>
                <span className="font-mono text-[11px] text-[var(--ink3)]">
                  {t("articles", { count: counts[topic] })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
