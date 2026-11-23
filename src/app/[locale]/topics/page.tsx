import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArticleCover } from "@/components/article-cover";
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
      <div className="page-container py-16 sm:py-24">
        <h1 className="article-title text-[var(--ink)]">{t("indexTitle")}</h1>
        <p className="dek mt-4 max-w-2xl text-[var(--ink2)]">{t("indexDek")}</p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {TOPIC_IDS.map((topic) => {
            const latest = posts.find((post) => post.topic === topic);
            return (
              <li key={topic} className="h-full">
                <Link
                  href={`/topics/${topic}`}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--line2)]"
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
                    <div className="aspect-[16/9] bg-[var(--bg-code)]" />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
                      {t(`items.${topic}.title`)}
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink2)]">
                      {t(`items.${topic}.description`)}
                    </p>
                    <p className="mt-5 font-mono text-[11px] text-[var(--ink3)]">
                      {t("articles", { count: counts[topic] })}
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
