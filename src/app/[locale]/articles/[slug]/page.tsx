import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { ArticleCover } from "@/components/article-cover";
import { ArticleToc } from "@/components/article-toc";
import { ShareActions } from "@/components/share-actions";
import { SubscribeForm } from "@/components/subscribe-form";
import { UnpublishedArticle } from "@/components/unpublished-article";
import { Link } from "@/i18n/navigation";
import { formatPostDate } from "@/lib/format";
import { extractH2 } from "@/lib/headings";
import { relatedPosts, seriesDefinition } from "@/lib/journal";
import { renderMdx } from "@/lib/mdx";
import { getPostBySlug, getPublishedPosts } from "@/lib/posts";
import { buildArticleJsonLd, buildPageMetadata } from "@/seo";
import { getPortfolioUrl, getSiteUrl } from "@/site";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = locale === "fr" ? "fr" : "en";
  const post = await getPostBySlug(loc, slug);
  if (!post) return {};

  if (post.meta.draft) {
    return buildPageMetadata({
      locale,
      path: `/articles/${slug}`,
      title: post.meta.title,
      description: post.meta.excerpt,
      image: post.meta.coverImage,
      robots: { index: false, follow: true },
    });
  }

  return buildPageMetadata({
    locale,
    path: `/articles/${slug}`,
    title: post.meta.title,
    description: post.meta.excerpt,
    openGraphType: "article",
    publishedTime: `${post.meta.publishedAt}T12:00:00.000Z`,
    image: post.meta.coverImage,
  });
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale === "fr" ? "fr" : "en";
  const post = await getPostBySlug(loc, slug);

  if (!post) {
    notFound();
  }

  if (post.meta.draft) {
    return <UnpublishedArticle post={post.meta} locale={loc} />;
  }

  const t = await getTranslations("articles");
  const topics = await getTranslations("topics.items");
  const seriesT = await getTranslations("seriesPage");
  const home = await getTranslations("home");
  const portfolioUrl = getPortfolioUrl();
  const posts = await getPublishedPosts(loc);
  const headings = extractH2(post.content);
  const series = post.meta.series
    ? seriesDefinition(post.meta.series)
    : undefined;
  const index = posts.findIndex((item) => item.slug === post.meta.slug);
  const newer = index > 0 ? posts[index - 1] : undefined;
  const older =
    index >= 0 && index < posts.length - 1 ? posts[index + 1] : undefined;
  const neighbors = new Set(
    [newer?.slug, older?.slug].filter((slug): slug is string => Boolean(slug)),
  );
  const related = relatedPosts(posts, post.meta, 8)
    .filter((item) => !neighbors.has(item.slug))
    .slice(0, 3);
  const seriesTitle = series
    ? seriesT(`items.${series.slug}.title`)
    : undefined;

  const content = await renderMdx(
    post.content,
    {
      statusLabel: t("adrStatus"),
      contextLabel: t("adrContext"),
      decisionLabel: t("adrDecision"),
      consequencesLabel: t("adrConsequences"),
    },
    loc,
  );

  const articleJsonLd = buildArticleJsonLd({
    locale: loc,
    slug: post.meta.slug,
    title: post.meta.title,
    excerpt: post.meta.excerpt,
    publishedAt: post.meta.publishedAt,
    coverImage: post.meta.coverImage,
  });

  const shareUrl = `${getSiteUrl()}${loc === "fr" ? "/fr" : ""}/articles/${post.meta.slug}`;
  const minutesLabel = t("minutes", { count: post.meta.readingMinutes });

  return (
    <main
      id="main-content"
      className="flex-1 outline-none"
      tabIndex={-1}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <article className="page-container pt-10 pb-16 sm:pt-14 sm:pb-20">
        <header className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {post.meta.topic ? (
              <Link
                href={`/topics/${post.meta.topic}`}
                className="chip text-[var(--acc)]"
              >
                {topics(`${post.meta.topic}.title`)}
              </Link>
            ) : null}
            <span className="chip">{t(`kinds.${post.meta.kind}`)}</span>
            {series && seriesTitle && post.meta.seriesPart ? (
              <Link
                href={`/series/${series.slug}`}
                className="chip"
              >
                {t("partOf", {
                  part: post.meta.seriesPart,
                  series: seriesTitle,
                })}
              </Link>
            ) : null}
          </div>
          <h1 className="article-title mt-6 text-[var(--ink)]">
            {post.meta.title}
          </h1>
          <p className="dek mt-5 text-[var(--ink2)]">{post.meta.excerpt}</p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--line)] py-4">
            <div className="flex items-center gap-3">
              <Image
                src="/profile.png"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rounded-full object-cover ring-2 ring-[var(--line)]"
              />
              <div className="leading-tight">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  {home("authorName")}
                </p>
                <p className="meta mt-1">
                  <time dateTime={post.meta.publishedAt}>
                    {formatPostDate(post.meta.publishedAt, loc)}
                  </time>
                  <span aria-hidden> · </span>
                  {minutesLabel}
                </p>
              </div>
            </div>
            <div className="xl:hidden">
              <ShareActions url={shareUrl} title={post.meta.title} />
            </div>
          </div>
        </header>

        <div className="mx-auto mt-10 max-w-5xl">
          <ArticleCover
            slug={post.meta.slug}
            cover={post.meta.cover}
            title={post.meta.title}
            priority
          />
        </div>

        <div className="mt-10 sm:mt-14 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,42rem)_minmax(0,1fr)] xl:gap-12">
          <div className="hidden xl:block">
            <ArticleToc
              headings={headings}
              readingMinutes={post.meta.readingMinutes}
              placement="rail"
              railClassName="ml-auto max-w-[14rem]"
            />
          </div>

          <div className="min-w-0">
            {headings.length > 0 ? (
              <div className="mx-auto mb-10 max-w-[68ch] xl:hidden">
                <ArticleToc
                  headings={headings}
                  readingMinutes={post.meta.readingMinutes}
                  placement="inline"
                />
              </div>
            ) : null}
            <div id="article-body" className="prose-article mx-auto">
              {content}
            </div>
          </div>

          <aside className="hidden xl:block">
            <div className="sticky top-24">
              <ShareActions url={shareUrl} title={post.meta.title} layout="rail" />
            </div>
          </aside>
        </div>
      </article>

      {(older || newer) && (
        <nav
          aria-label={t("moreEssays")}
          className="border-t border-[var(--line)]"
        >
          <div className="page-container grid gap-4 py-10 sm:grid-cols-2">
            {older ? (
              <Link
                href={`/articles/${older.slug}`}
                className="group flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--line2)]"
              >
                <span className="eyebrow inline-flex items-center gap-1.5">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden />
                  {t("previous")}
                </span>
                <span className="mt-3 text-lg leading-snug font-semibold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
                  {older.title}
                </span>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {newer ? (
              <Link
                href={`/articles/${newer.slug}`}
                className="group flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--line2)] sm:items-end sm:text-right"
              >
                <span className="eyebrow inline-flex items-center gap-1.5">
                  {t("next")}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
                <span className="mt-3 text-lg leading-snug font-semibold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
                  {newer.title}
                </span>
              </Link>
            ) : null}
          </div>
        </nav>
      )}

      {related.length > 0 && (
        <section className="border-t border-[var(--line)] bg-[var(--surface)]">
          <div className="page-container py-12 sm:py-16">
            <h2 className="h2 text-[var(--ink)]">{t("alsoLike")}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ArticleCard
                  key={item.slug}
                  post={item}
                  locale={loc}
                  heading="h3"
                  kindLabel={t(`kinds.${item.kind}`)}
                  topicLabel={
                    item.topic ? topics(`${item.topic}.title`) : undefined
                  }
                  minutesLabel={t("minutes", {
                    count: item.readingMinutes,
                  })}
                  readMoreLabel={t("readMore")}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-[var(--line)]">
        <div className="page-container grid gap-8 py-12 sm:py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">{t("subscribeClose")}</p>
            <h2 className="h2 mt-3 text-[var(--ink)]">{t("endCtaTitle")}</h2>
            <p className="mt-3 max-w-lg text-[var(--ink2)]">
              {t("endCtaSubtitle")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`${portfolioUrl}/${loc}#contact`}
                className="btn-line h-10 rounded-full px-4 text-sm"
              >
                {t("endCtaButton")}
              </a>
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1 px-2 text-sm font-medium text-[var(--acc)]"
              >
                {t("endCtaPortfolio")}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <SubscribeForm id={`essay-${slug}-email`} showHint />
          </div>
        </div>
      </section>
    </main>
  );
}
