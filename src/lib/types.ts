export type ArticleKind =
  | "writing"
  | "code"
  | "design"
  | "adr"
  | "document"
  | "reflection";

export type TopicId =
  | "payments"
  | "reliability"
  | "architecture"
  | "ai-agents"
  | "templates";

export type PostFrontmatter = {
  title: string;
  excerpt: string;
  kind: ArticleKind;
  publishedAt: string;
  draft?: boolean;
  cover?: string;
  tags?: string[];
  relatedProjects?: string[];
  topic?: TopicId;
  series?: string;
  seriesPart?: number;
  featured?: boolean;
  startHere?: number;
};

export type LocaleCode = "en" | "fr";

export type AdminLocalePost = {
  frontmatter: PostFrontmatter;
  content: string;
  exists: boolean;
};

export type AdminPostPair = {
  slug: string;
  locales: Record<LocaleCode, AdminLocalePost | null>;
};

export type PostMeta = PostFrontmatter & {
  slug: string;
  coverImage: string;
  readingTime: string;
  readingMinutes: number;
};

export type SearchEntry = {
  slug: string;
  title: string;
  excerpt: string;
  kind: ArticleKind;
  topic?: TopicId;
  tags: string[];
  readingMinutes: number;
};

export type Post = {
  meta: PostMeta;
  content: string;
};
