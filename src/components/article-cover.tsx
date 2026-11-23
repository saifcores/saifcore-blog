import Image from "next/image";
import { getArticleCoverVariants } from "@/lib/article-covers";

type Props = {
  slug: string;
  cover?: string;
  title: string;
  priority?: boolean;
  className?: string;
  hideLabel?: boolean;
  flush?: boolean;
};

export function ArticleCover({
  slug,
  cover,
  title,
  priority = false,
  className = "",
  hideLabel = false,
  flush = false,
}: Props) {
  const { dark, light } = getArticleCoverVariants(slug, cover);
  const sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 640px";
  const frame = flush ? "" : "rounded-2xl border border-[var(--border-subtle)]";

  return (
    <div
      className={`relative aspect-[16/9] w-full overflow-hidden bg-[var(--bg-code)] ${frame} ${className}`}
    >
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
      {hideLabel ? null : <span className="sr-only">{title}</span>}
    </div>
  );
}
