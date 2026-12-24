import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { GithubIcon, LinkedinIcon } from "@/components/brand-icons";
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

  const home = await getTranslations("home");
  const socialClass =
    "inline-flex h-10 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--line2)]";

  return (
    <main id="main-content" className="flex-1 outline-none" tabIndex={-1}>
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_80%_at_100%_0%,color-mix(in_srgb,var(--brand)_12%,transparent),transparent_70%)]"
        />
        <div className="page-container relative grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <p className="eyebrow">{t("kicker")}</p>
            <h1 className="display mt-5 max-w-3xl text-[var(--ink)]">
              {t("title")}
            </h1>
            <p className="dek mt-6 max-w-2xl text-[var(--ink2)]">{t("body")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={socialClass}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden />
                {t("portfolio")}
              </a>
              <a
                href={getLinkedinUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={socialClass}
              >
                <LinkedinIcon className="h-3.5 w-3.5" />
                {t("linkedin")}
              </a>
              <a
                href={getGithubUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className={socialClass}
              >
                <GithubIcon className="h-3.5 w-3.5" />
                {t("github")}
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]">
            <Image
              src="/profile.png"
              alt={home("authorName")}
              width={480}
              height={480}
              priority
              className="aspect-square w-full rounded-2xl object-cover"
            />
            <div className="mt-5 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  {home("authorName")}
                </p>
                <p className="text-sm text-[var(--ink2)]">{home("authorRole")}</p>
              </div>
              <p className="meta inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                {t("place")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="page-container py-14 sm:py-20" aria-labelledby="focus-heading">
        <h2 id="focus-heading" className="h2 text-[var(--ink)]">
          {t("focus")}
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FOCUS.map((key, index) => (
            <li
              key={key}
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6"
            >
              <p className="font-mono text-xs text-[var(--acc)]">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--ink)]">
                {t(`focusItems.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink2)]">
                {t(`focusItems.${key}.body`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {selected.length > 0 && (
        <section
          className="border-t border-[var(--line)] bg-[var(--surface)]"
          aria-labelledby="selected-heading"
        >
          <div className="page-container py-14 sm:py-20">
            <h2 id="selected-heading" className="h2 text-[var(--ink)]">
              {t("selected")}
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          </div>
        </section>
      )}

      <section className="page-container py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[color-mix(in_srgb,var(--brand)_16%,transparent)] blur-3xl"
          />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="h2 text-[var(--ink)]">{t("contact")}</h2>
              <p className="mt-3 max-w-xl text-[var(--ink2)]">
                {t("contactBody")}
              </p>
            </div>
            <a
              href={workUrl}
              className="btn-accent h-11 shrink-0 rounded-full px-6 text-sm"
            >
              {articles("endCtaButton")}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
