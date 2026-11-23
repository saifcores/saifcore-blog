import type { PostMeta, TopicId } from "./types";

export const TOPIC_IDS = [
  "payments",
  "reliability",
  "architecture",
  "ai-agents",
  "templates",
] as const satisfies readonly TopicId[];

const TOPIC_SET = new Set<string>(TOPIC_IDS);

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === "string" && TOPIC_SET.has(value);
}

const SERIES_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type SeriesDefinition = {
  slug: string;
  topic: TopicId;
  draftPart: number;
};

export const SERIES_CATALOG: SeriesDefinition[] = [
  {
    slug: "payment-states-that-lie",
    topic: "payments",
    draftPart: 4,
  },
];

export function seriesDefinition(slug: string): SeriesDefinition | undefined {
  return SERIES_CATALOG.find((series) => series.slug === slug);
}

export function readEditorial(data: Record<string, unknown>): {
  topic?: TopicId;
  series?: string;
  seriesPart?: number;
  featured?: boolean;
  startHere?: number;
} {
  const seriesPart = positiveInt(data.seriesPart);
  const startHere = positiveInt(data.startHere);
  const series =
    typeof data.series === "string" && SERIES_SLUG.test(data.series)
      ? data.series
      : undefined;

  return {
    topic: isTopicId(data.topic) ? data.topic : undefined,
    series,
    seriesPart,
    featured: data.featured === true ? true : undefined,
    startHere,
  };
}

function positiveInt(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) {
    return value;
  }
  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return parsed > 0 ? parsed : undefined;
  }
  return undefined;
}

export function countByTopic(posts: PostMeta[]): Record<TopicId, number> {
  const counts = {
    payments: 0,
    reliability: 0,
    architecture: 0,
    "ai-agents": 0,
    templates: 0,
  } satisfies Record<TopicId, number>;

  for (const post of posts) {
    if (post.topic) counts[post.topic] += 1;
  }

  return counts;
}

export function featuredPost(posts: PostMeta[]): PostMeta | undefined {
  return (
    posts.find((post) => post.featured) ??
    [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0]
  );
}

export function startHerePosts(posts: PostMeta[]): PostMeta[] {
  return posts
    .filter((post) => typeof post.startHere === "number")
    .sort((a, b) => (a.startHere ?? 0) - (b.startHere ?? 0));
}

export function seriesPosts(posts: PostMeta[], slug: string): PostMeta[] {
  return posts
    .filter((post) => post.series === slug)
    .sort((a, b) => (a.seriesPart ?? 0) - (b.seriesPart ?? 0));
}

export function relatedPosts(
  posts: PostMeta[],
  current: PostMeta,
  limit = 3,
): PostMeta[] {
  const others = posts.filter((post) => post.slug !== current.slug);

  function rank(post: PostMeta): number {
    if (current.series && post.series === current.series) return 0;
    if (current.topic && post.topic === current.topic) return 1;
    return 2;
  }

  return [...others].sort((a, b) => rank(a) - rank(b)).slice(0, limit);
}
