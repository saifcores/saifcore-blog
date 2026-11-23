import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { ArticleCard } from "@/components/article-card";
import { getPublishedPosts } from "@/lib/posts";
import { buildPageMetadata } from "@/seo";
import {
  getCalendlyUrl,
  getGithubUrl,
  getLinkedinUrl,
  getPortfolioUrl,
} from "@/site";

type Props = {
  params: Promise<{ locale: string }>;
};

const SELECTED = [
  "retry-storm-double-payout",
  "stop-shipping-is-paid-true",
  "agentic-payments-trust-layer",
];

const FOCUS = ["rails", "ledgers", "backends", "agents"] as const;

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "about",
  });

  return buildPageMetadata({
    locale,
    path: "/about",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("about");
  const articles = await getTranslations("articles");
  const topics = await getTranslations("topics.items");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const selected = SELECTED.map((slug) =>
    posts.find((post) => post.slug === slug),
  ).filter((post): post is NonNullable<typeof post> => Boolean(post));
  const portfolioUrl = getPortfolioUrl();
  const workUrl = getCalendlyUrl() ?? portfolioUrl;

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <div className="page-container py-16 sm:py-24">
        <p className="font-mono text-[11px] tracking-[0.16em] text-[var(--ink3)] uppercase">
          {t("kicker")}
        </p>
        <h1 className="article-title mt-4 max-w-3xl text-[var(--ink)]">
          {t("title")}
        </h1>
        <p className="dek mt-5 max-w-2xl text-[var(--ink2)]">{t("body")}</p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm font-medium">
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--acc)]"
          >
            {t("portfolio")} ↗
          </a>
          <a
            href={getLinkedinUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--acc)]"
          >
            {t("linkedin")} ↗
          </a>
          <a
            href={getGithubUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--acc)]"
          >
            {t("github")} ↗
          </a>
        </div>

        <div className="mt-10 flex items-center gap-4">
          <Image
            src="/profile.png"
            alt=""
            width={64}
            height={64}
            className="h-16 w-16 rounded-full object-cover ring-1 ring-[var(--line)]"
          />
          <div>
            <p className="text-sm font-semibold text-[var(--ink)]">
              {articles("author")}
            </p>
            <p className="font-mono text-[11px] text-[var(--ink3)]">
              {t("place")}
            </p>
          </div>
        </div>

        <h2 className="mt-14 font-display text-3xl text-[var(--ink)]">
          {t("focus")}
        </h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2">
          {FOCUS.map((key, index) => (
            <li key={key} className="border-t border-[var(--line)] pt-4">
              <p className="font-mono text-[11px] text-[var(--ink3)]">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-lg text-[var(--ink)]">
                {t(`focusItems.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink2)]">
                {t(`focusItems.${key}.body`)}
              </p>
            </li>
          ))}
        </ol>

        {selected.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-3xl text-[var(--ink)]">
              {t("selected")}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {selected.map((post) => (
                <ArticleCard
                  key={post.slug}
                  post={post}
                  locale={loc}
                  heading="h3"
                  kindLabel={articles(`kinds.${post.kind}`)}
                  topicLabel={
                    post.topic ? topics(`${post.topic}.title`) : undefined
                  }
                  minutesLabel={articles("minutes", {
                    count: post.readingMinutes,
                  })}
                  readMoreLabel={articles("readMore")}
                />
              ))}
            </div>
          </section>
        )}

        <section className="mt-14 max-w-xl border-t border-[var(--line)] pt-8">
          <h2 className="font-display text-3xl text-[var(--ink)]">
            {t("contact")}
          </h2>
          <p className="mt-3 text-[var(--ink2)]">{t("contactBody")}</p>
          <a href={workUrl} className="btn-accent mt-5 px-4 py-2.5 text-sm">
            {articles("endCtaButton")}
          </a>
        </section>
      </div>
    </main>
  );
}
