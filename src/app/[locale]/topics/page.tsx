import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ArticleCover } from "@/components/article-cover";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader
        eyebrow={t("articles", { count: posts.length })}
        title={t("indexTitle")}
        dek={t("indexDek")}
      />
      <div className="page-container py-12 sm:py-16">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TOPIC_IDS.map((topic, index) => {
            const latest = posts.find((post) => post.topic === topic);
            return (
              <li key={topic} className="h-full">
                <Link
                  href={`/topics/${topic}`}
                  className="post-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-[var(--line2)] hover:shadow-[var(--shadow)]"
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
                    <div className="aspect-[16/9] bg-[var(--code)]" />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="eyebrow">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
                      {t(`items.${topic}.title`)}
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink2)]">
                      {t(`items.${topic}.description`)}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
                      <span className="meta">
                        {t("articles", { count: counts[topic] })}
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-[var(--acc)] transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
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
