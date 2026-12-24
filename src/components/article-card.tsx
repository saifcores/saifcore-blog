import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getArticleCoverVariants } from "@/lib/article-covers";
import { formatPostDate } from "@/lib/format";
import type { PostMeta } from "@/lib/types";

export type ArticleCardVariant = "hero" | "default" | "compact";

type Props = {
  post: PostMeta;
  locale: "en" | "fr";
  kindLabel: string;
  minutesLabel: string;
  readMoreLabel: string;
  topicLabel?: string;
  authorLabel?: string;
  priority?: boolean;
  heading?: "h2" | "h3";
  variant?: ArticleCardVariant;
};

const SIZES: Record<ArticleCardVariant, string> = {
  hero: "(max-width: 1024px) 100vw, 66vw",
  default: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
  compact: "128px",
};

function CoverImages({
  dark,
  light,
  priority,
  sizes,
}: {
  dark: string;
  light?: string | null;
  priority: boolean;
  sizes: string;
}) {
  return (
    <>
      <Image
        src={dark}
        alt=""
        fill
        unoptimized
        priority={priority}
        sizes={sizes}
        className={`post-card-image object-cover ${light ? "cover-variant-dark" : ""}`}
      />
      {light && (
        <Image
          src={light}
          alt=""
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className="post-card-image cover-variant-light object-cover"
        />
      )}
    </>
  );
}

function Meta({
  date,
  minutesLabel,
  className = "",
}: {
  date: React.ReactNode;
  minutesLabel: string;
  className?: string;
}) {
  return (
    <p className={`font-mono text-[11px] tracking-wide ${className}`}>
      {date}
      <span aria-hidden> · </span>
      {minutesLabel}
    </p>
  );
}

export function ArticleCard({
  post,
  locale,
  kindLabel,
  minutesLabel,
  readMoreLabel,
  topicLabel,
  priority = false,
  heading = "h2",
  variant = "default",
}: Props) {
  const href = `/articles/${post.slug}`;
  const cover = getArticleCoverVariants(post.slug, post.cover);
  const sizes = SIZES[variant];
  const Title = heading;
  const tag = topicLabel ?? kindLabel;
  const date = (
    <time dateTime={post.publishedAt}>
      {formatPostDate(post.publishedAt, locale)}
    </time>
  );

  if (variant === "hero") {
    return (
      <article className="post-card h-full">
        <Link
          href={href}
          className="group relative flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-3xl bg-[var(--code)] sm:min-h-[28rem]"
        >
          <div className="absolute inset-0">
            <CoverImages
              dark={cover.dark}
              light={cover.light}
              priority={priority}
              sizes={sizes}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/5" />
          <div className="relative flex max-w-2xl flex-col p-6 text-white sm:p-8">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-white/80 uppercase">
              {tag}
            </p>
            <Title className="mt-3 text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
              {post.title}
            </Title>
            <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed text-white/80 sm:text-base">
              {post.excerpt}
            </p>
            <div className="mt-5 flex items-center justify-between gap-4">
              <Meta
                date={date}
                minutesLabel={minutesLabel}
                className="text-white/70"
              />
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                {readMoreLabel}
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="post-card">
        <Link
          href={href}
          className="group flex items-start gap-4 rounded-2xl p-2 -m-2 transition-colors hover:bg-[var(--subtle)]"
        >
          <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl bg-[var(--code)] sm:w-32">
            <CoverImages
              dark={cover.dark}
              light={cover.light}
              priority={priority}
              sizes={sizes}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-[var(--acc)] uppercase">
              {tag}
            </p>
            <Title className="mt-1.5 line-clamp-3 text-base leading-snug font-semibold tracking-tight text-[var(--ink)] transition-colors group-hover:text-[var(--acc)]">
              {post.title}
            </Title>
            <Meta
              date={date}
              minutesLabel={minutesLabel}
              className="mt-2 text-[var(--ink3)]"
            />
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="post-card h-full">
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-[var(--line2)] hover:shadow-[var(--shadow)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--code)]">
          <CoverImages
            dark={cover.dark}
            light={cover.light}
            priority={priority}
            sizes={sizes}
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="font-mono text-[10.5px] font-medium tracking-[0.14em] text-[var(--acc)] uppercase">
            {tag}
          </p>
          <Title className="mt-2.5 text-lg leading-snug font-semibold tracking-tight text-balance text-[var(--ink)] transition-colors group-hover:text-[var(--acc)] sm:text-xl">
            {post.title}
          </Title>
          <p className="mt-2.5 line-clamp-3 flex-1 text-[15px] leading-relaxed text-[var(--ink2)]">
            {post.excerpt}
          </p>
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
            <Meta
              date={date}
              minutesLabel={minutesLabel}
              className="text-[var(--ink3)]"
            />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--acc)]">
              {readMoreLabel}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
