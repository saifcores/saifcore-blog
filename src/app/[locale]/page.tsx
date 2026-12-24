import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { SubscribeForm } from "@/components/subscribe-form";
import { Link } from "@/i18n/navigation";
import {
  countByTopic,
  featuredPost,
  SERIES_CATALOG,
  startHerePosts,
  TOPIC_IDS,
} from "@/lib/journal";
import { getPublishedPosts } from "@/lib/posts";
import type { PostMeta } from "@/lib/types";
import { buildPageMetadata } from "@/seo";

type Props = {
  params: Promise<{ locale: string }>;
};

export const dynamic = "force-dynamic";

const FIRST_GRID_SIZE = 6;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "home",
  });

  return buildPageMetadata({
    locale,
    path: "/",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("home");
  const nav = await getTranslations("nav");
  const articles = await getTranslations("articles");
  const topics = await getTranslations("topics.items");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const lead = featuredPost(posts);
  const startHere = startHerePosts(posts).slice(0, 3);
  const counts = countByTopic(posts);
  const latest = posts.filter((post) => post.slug !== lead?.slug).slice(0, 3);
  const shown = new Set([lead?.slug, ...latest.map((post) => post.slug)]);
  const rest = posts.filter((post) => !shown.has(post.slug));
  const firstGrid = rest.slice(0, FIRST_GRID_SIZE);
  const secondGrid = rest.slice(FIRST_GRID_SIZE);
  const seriesCount = SERIES_CATALOG.filter((series) =>
    posts.some((post) => post.series === series.slug),
  ).length;

  const card = (
    post: PostMeta,
    options: {
      variant?: "hero" | "default" | "compact";
      priority?: boolean;
      heading?: "h2" | "h3";
    } = {},
  ) => (
    <ArticleCard
      key={post.slug}
      post={post}
      locale={loc}
      heading={options.heading ?? "h3"}
      variant={options.variant}
      priority={options.priority}
      kindLabel={articles(`kinds.${post.kind}`)}
      topicLabel={post.topic ? topics(`${post.topic}.title`) : undefined}
      minutesLabel={articles("minutes", { count: post.readingMinutes })}
      readMoreLabel={articles("readMore")}
    />
  );

  return (
    <main
      id="main-content"
      className="flex-1 outline-none"
      tabIndex={-1}
    >
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_15%_0%,color-mix(in_srgb,var(--brand)_14%,transparent),transparent_70%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(var(--line)_1px,transparent_1px),linear-gradient(90deg,var(--line)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top_left,black_10%,transparent_65%)] opacity-60"
        />
        <div className="page-container relative grid gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <span
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ok)]"
                aria-hidden
              />
              {t("eyebrow")}
            </p>
            <h1 className="display mt-5 max-w-3xl text-[var(--ink)]">
              {t("masthead")}
            </h1>
            <p className="dek mt-6 max-w-2xl text-[var(--ink2)]">
              {t("subtitle")}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#subscribe" className="btn-accent h-11 rounded-full px-5 text-sm">
                {nav("subscribe")}
              </a>
              <Link href="/topics" className="btn-line h-11 rounded-full px-5 text-sm">
                {t("browseTopics")}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/profile.png"
                  alt=""
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full object-cover ring-2 ring-[var(--line)]"
                />
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {t("authorName")}
                  </p>
                  <p className="text-xs text-[var(--ink3)]">{t("authorRole")}</p>
                </div>
              </div>
              <dl className="flex gap-6 border-l border-[var(--line)] pl-6 sm:gap-8 sm:pl-8">
                <Stat value={posts.length} label={t("statEssays", { count: posts.length })} />
                <Stat value={TOPIC_IDS.length} label={t("statTopics", { count: TOPIC_IDS.length })} />
                <Stat value={seriesCount} label={t("statSeries", { count: seriesCount })} />
              </dl>
            </div>
          </div>

          {startHere.length > 0 ? (
            <aside
              aria-labelledby="start-here"
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]/80 p-6 shadow-[var(--shadow)] backdrop-blur"
            >
              <h2 id="start-here" className="eyebrow">
                {t("startHere")}
              </h2>
              <ol className="mt-4 divide-y divide-[var(--line)]">
                {startHere.map((post, index) => (
                  <li key={post.slug}>
                    <Link
                      href={`/articles/${post.slug}`}
                      className="group flex gap-4 py-4 first:pt-2 last:pb-0"
                    >
                      <span className="font-mono text-sm text-[var(--acc)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
                          {post.title}
                        </span>
                        <span className="meta mt-1 block">
                          {articles("minutes", { count: post.readingMinutes })}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </aside>
          ) : null}
        </div>
      </section>

      {posts.length === 0 ? (
        <section className="page-container py-16">
          <p className="text-sm text-[var(--ink3)]">{t("empty")}</p>
        </section>
      ) : (
        <>
          <section
            aria-labelledby="latest-heading"
            className="page-container py-12 sm:py-16"
          >
            <h2 id="latest-heading" className="sr-only">
              {t("latest")}
            </h2>
            <div className="grid gap-8 lg:grid-cols-3">
              {lead ? (
                <div className="lg:col-span-2">
                  {card(lead, { variant: "hero", priority: true })}
                </div>
              ) : null}
              {latest.length > 0 ? (
                <div className="flex flex-col">
                  <p className="eyebrow">{t("latest")}</p>
                  <div className="mt-5 flex flex-1 flex-col justify-between gap-6">
                    {latest.map((post) =>
                      card(post, { variant: "compact", priority: true }),
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <section
            aria-labelledby="topics-heading"
            className="border-y border-[var(--line)] bg-[var(--surface)]"
          >
            <div className="page-container flex flex-col gap-4 py-6 md:flex-row md:items-center">
              <h2 id="topics-heading" className="eyebrow shrink-0">
                {t("browseByTopic")}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {TOPIC_IDS.map((topic) => (
                  <li key={topic}>
                    <Link href={`/topics/${topic}`} className="chip">
                      {topics(`${topic}.title`)}
                      <span className="font-mono text-[11px] text-[var(--ink3)]">
                        {counts[topic]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {firstGrid.length > 0 ? (
            <section
              aria-labelledby="index-heading"
              className="page-container py-12 sm:py-16"
            >
              <div className="flex items-end justify-between gap-4">
                <h2 id="index-heading" className="h2 text-[var(--ink)]">
                  {t("index")}
                </h2>
                <p className="meta">
                  {posts.length} {t("statEssays", { count: posts.length })}
                </p>
              </div>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {firstGrid.map((post) => card(post))}
              </div>
            </section>
          ) : null}

          <section className="page-container pb-12 sm:pb-16">
            <div className="relative overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 sm:p-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[color-mix(in_srgb,var(--brand)_18%,transparent)] blur-3xl"
              />
              <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
                <div>
                  <p className="eyebrow">{nav("subscribe")}</p>
                  <h2 className="h2 mt-3 text-[var(--ink)]">{t("bandTitle")}</h2>
                  <p className="mt-3 max-w-md text-[var(--ink2)]">
                    {t("bandBody")}
                  </p>
                </div>
                <SubscribeForm id="home-band-email" showHint />
              </div>
            </div>
          </section>

          {secondGrid.length > 0 ? (
            <section
              aria-label={t("index")}
              className="page-container pb-16 sm:pb-20"
            >
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {secondGrid.map((post) => card(post))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </main>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="leading-tight">
        <span className="block text-xl font-semibold tracking-tight text-[var(--ink)]">
          {value}
        </span>
        <span className="meta block" aria-hidden>
          {label}
        </span>
      </dd>
    </div>
  );
}
