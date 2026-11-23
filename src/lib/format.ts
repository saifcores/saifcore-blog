import type { LocaleCode } from "./types";

export function formatPostDate(iso: string, locale: LocaleCode): string {
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${iso}T12:00:00`));
}

export function toSearchEntry(post: {
  slug: string;
  title: string;
  excerpt: string;
  kind: import("./types").ArticleKind;
  topic?: import("./types").TopicId;
  tags?: string[];
  readingMinutes: number;
}) {
  return {
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    kind: post.kind,
    topic: post.topic,
    tags: post.tags ?? [],
    readingMinutes: post.readingMinutes,
  };
}
