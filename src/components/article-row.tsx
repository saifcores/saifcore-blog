import { Link } from "@/i18n/navigation";
import { formatPostDate } from "@/lib/format";
import type { PostMeta } from "@/lib/types";

type Props = {
  post: PostMeta;
  locale: "en" | "fr";
  variant?: "text" | "compact";
  kindLabel: string;
  topicLabel?: string;
  minutesLabel: string;
  index?: number;
};

export function ArticleRow({
  post,
  locale,
  variant = "text",
  kindLabel,
  topicLabel,
  minutesLabel,
  index,
}: Props) {
  const href = `/articles/${post.slug}`;

  if (variant === "compact") {
    return (
      <article className="flex items-baseline gap-3 border-b border-[var(--line)] py-3">
        {typeof index === "number" && (
          <span className="font-mono text-xs text-[var(--ink3)]">
            {String(index).padStart(2, "0")}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-[var(--ink)]">
            <Link href={href} className="hover:text-[var(--acc)]">
              {post.title}
            </Link>
          </h2>
          <p className="mt-1 text-xs text-[var(--ink3)]">
            {kindLabel}
            <span aria-hidden> · </span>
            {minutesLabel}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="border-b border-[var(--line)] py-5">
      <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--acc)] uppercase">
        {kindLabel}
        {topicLabel ? ` · ${topicLabel}` : ""}
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-[var(--ink)]">
        <Link href={href} className="hover:text-[var(--acc)]">
          {post.title}
        </Link>
      </h2>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[var(--ink2)]">
        {post.excerpt}
      </p>
      <p className="mt-2 text-xs text-[var(--ink3)]">
        <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt, locale)}</time>
        <span aria-hidden> · </span>
        {minutesLabel}
      </p>
    </article>
  );
}
