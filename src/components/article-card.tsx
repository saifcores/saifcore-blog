import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getArticleCoverVariants } from "@/lib/article-covers";
import type { PostMeta } from "@/lib/types";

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
  featured?: boolean;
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
        className={`object-cover ${light ? "cover-variant-dark" : ""}`}
      />
      {light && (
        <Image
          src={light}
          alt=""
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className="cover-variant-light object-cover"
        />
      )}
    </>
  );
}

function CardFooter({
  readMoreLabel,
  minutesLabel,
  authorLabel,
  onImage = false,
}: {
  readMoreLabel: string;
  minutesLabel: string;
  authorLabel?: string;
  onImage?: boolean;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <p
        className={`text-xs font-semibold tracking-wide uppercase ${
          onImage ? "text-white" : "text-[var(--acc)]"
        }`}
      >
        {readMoreLabel}
      </p>
      <div className="flex items-center gap-2">
        <p
          className={`text-xs ${onImage ? "text-white/80" : "text-[var(--ink3)]"}`}
        >
          {minutesLabel}
        </p>
        {authorLabel ? (
          <Image
            src="/profile.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-full object-cover"
          />
        ) : null}
      </div>
    </div>
  );
}

export function ArticleCard({
  post,
  kindLabel,
  minutesLabel,
  readMoreLabel,
  topicLabel,
  authorLabel,
  priority = false,
  heading = "h2",
  featured = false,
}: Props) {
  const href = `/articles/${post.slug}`;
  const cover = getArticleCoverVariants(post.slug, post.cover);
  const coverSizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw";
  const Title = heading;
  const tag = topicLabel ?? kindLabel;

  if (featured) {
    return (
      <article className="post-card h-full">
        <Link
          href={href}
          className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-2xl bg-[var(--bg-code)]"
        >
          <div className="absolute inset-0">
            <CoverImages
              dark={cover.dark}
              light={cover.light}
              priority={priority}
              sizes={coverSizes}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
          <div className="relative flex flex-col p-5 text-white">
            <p className="text-[11px] font-bold tracking-[0.16em] text-white/90 uppercase">
              {tag}
            </p>
            <Title className="mt-2 text-xl font-semibold leading-snug tracking-tight">
              {post.title}
            </Title>
            <CardFooter
              readMoreLabel={readMoreLabel}
              minutesLabel={minutesLabel}
              authorLabel={authorLabel}
              onImage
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
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--line2)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--bg-code)]">
          <CoverImages
            dark={cover.dark}
            light={cover.light}
            priority={priority}
            sizes={coverSizes}
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--acc)] uppercase">
            {tag}
          </p>
          <Title className="mt-3 text-xl font-semibold leading-snug tracking-tight text-[var(--ink)] transition group-hover:text-[var(--acc)]">
            {post.title}
          </Title>
          <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[var(--ink2)]">
            {post.excerpt}
          </p>
          <CardFooter
            readMoreLabel={readMoreLabel}
            minutesLabel={minutesLabel}
            authorLabel={authorLabel}
          />
        </div>
      </Link>
    </article>
  );
}
