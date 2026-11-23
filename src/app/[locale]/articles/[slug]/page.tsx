import type { Locale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { ArticleCover } from "@/components/article-cover";
import { ArticleToc } from "@/components/article-toc";
import { SubscribeForm } from "@/components/subscribe-form";
import { UnpublishedArticle } from "@/components/unpublished-article";
import { Link } from "@/i18n/navigation";
import { formatPostDate } from "@/lib/format";
import { extractH2 } from "@/lib/headings";
import { relatedPosts, seriesDefinition } from "@/lib/journal";
import { renderMdx } from "@/lib/mdx";
import { getPostBySlug, getPublishedPosts } from "@/lib/posts";
import { buildArticleJsonLd, buildPageMetadata } from "@/seo";
import { getPortfolioUrl } from "@/site";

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
      title: `${post.meta.title} | SAIFCORE Blog`,
      description: post.meta.excerpt,
      image: post.meta.coverImage,
      robots: { index: false, follow: true },
    });
  }

  return buildPageMetadata({
    locale,
    path: `/articles/${slug}`,
    title: `${post.meta.title} | SAIFCORE Blog`,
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
    .slice(0, 4);
  const seriesTitle = series
    ? seriesT(`items.${series.slug}.title`)
    : undefined;

  const content = await renderMdx(post.content, {
    statusLabel: t("adrStatus"),
    contextLabel: t("adrContext"),
    decisionLabel: t("adrDecision"),
    consequencesLabel: t("adrConsequences"),
  });

  const articleJsonLd = buildArticleJsonLd({
    locale: loc,
    slug: post.meta.slug,
    title: post.meta.title,
    excerpt: post.meta.excerpt,
    publishedAt: post.meta.publishedAt,
    coverImage: post.meta.coverImage,
  });

  return (
    <main
      id="main-content"
      className="flex-1 pb-8 outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
      tabIndex={-1}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <article className="page-container py-10 sm:py-14">
        <header className="mx-auto max-w-[68ch]">
          <p className="text-sm tracking-wide text-[var(--ink3)] uppercase">
            {t("byAuthor", { author: t("author") })}
            {post.meta.topic ? (
              <>
                {" "}
                {t("bylineIn")}{" "}
                <Link
                  href={`/topics/${post.meta.topic}`}
                  className="font-medium text-[var(--acc)]"
                >
                  {topics(`${post.meta.topic}.title`)}
                </Link>
              </>
            ) : null}
            <span aria-hidden> — </span>
            <time dateTime={post.meta.publishedAt}>
              {formatPostDate(post.meta.publishedAt, loc)}
            </time>
          </p>
          <h1 className="article-title mt-4 text-[var(--ink)]">
            {post.meta.title}
          </h1>
          <p className="dek mt-5 text-[var(--ink2)]">{post.meta.excerpt}</p>
          {series && seriesTitle && post.meta.seriesPart ? (
            <p className="mt-4 text-sm text-[var(--ink2)]">
              <Link
                href={`/series/${series.slug}`}
                className="font-medium text-[var(--acc)]"
              >
                {t("partOf", {
                  part: post.meta.seriesPart,
                  series: seriesTitle,
                })}
              </Link>
            </p>
          ) : null}
          <div className="mt-6">
            <ArticleToc
              headings={headings}
              readingMinutes={post.meta.readingMinutes}
              placement="inline"
            />
          </div>
        </header>

        <div className="mx-auto mt-8 max-w-5xl">
          <ArticleCover
            slug={post.meta.slug}
            cover={post.meta.cover}
            title={post.meta.title}
            priority
          />
        </div>

        <div id="article-body" className="prose-article mx-auto mt-10 max-w-[68ch] sm:mt-12">
          {content}
        </div>
      </article>

      {(older || newer) && (
        <nav
          aria-label={t("alsoLike")}
          className="border-t border-[var(--line)]"
        >
          <div className="page-container grid gap-8 py-10 sm:grid-cols-2">
            {older ? (
              <Link href={`/articles/${older.slug}`} className="group block">
                <p className="text-xs font-semibold tracking-[0.14em] text-[var(--ink3)] uppercase">
                  {t("previous")}
                </p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--ink)] group-hover:text-[var(--acc)]">
                  {older.title}
                </p>
              </Link>
            ) : (
              <span />
            )}
            {newer ? (
              <Link
                href={`/articles/${newer.slug}`}
                className="group block sm:text-right"
              >
                <p className="text-xs font-semibold tracking-[0.14em] text-[var(--ink3)] uppercase">
                  {t("next")}
                </p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-[var(--ink)] group-hover:text-[var(--acc)]">
                  {newer.title}
                </p>
              </Link>
            ) : null}
          </div>
        </nav>
      )}

      {related.length > 0 && (
        <section className="border-t border-[var(--line)]">
          <div className="page-container py-12 sm:py-16">
            <h2 className="font-display text-2xl text-[var(--ink)]">
              {t("alsoLike")}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
                  authorLabel={t("author")}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-[var(--line)]">
        <div className="page-container py-12 sm:py-16">
          <div className="max-w-[68ch]">
          <h2 className="font-display text-2xl text-[var(--ink)]">
            {t("subscribeClose")}
          </h2>
          <div className="mt-4">
            <SubscribeForm id={`essay-${slug}-email`} showHint />
          </div>
          <p className="mt-5 text-sm text-[var(--ink2)]">
            <a
              href={`${portfolioUrl}/${loc}#contact`}
              className="font-medium text-[var(--acc)]"
            >
              {t("endCtaButton")}
            </a>
            <span aria-hidden> · </span>
            <a
              href={portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--acc)]"
            >
              {t("endCtaPortfolio")} ↗
            </a>
          </p>
          </div>
        </div>
      </section>
    </main>
  );
}
