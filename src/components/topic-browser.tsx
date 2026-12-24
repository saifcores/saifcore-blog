"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArticleCard } from "@/components/article-card";
import { TOPIC_IDS } from "@/lib/journal";
import type { PostMeta, TopicId } from "@/lib/types";

const SORTS = ["newest", "oldest", "reading"] as const;
type Sort = (typeof SORTS)[number];

const PAGE = 6;

export function TopicBrowser({
  topic,
  posts,
  counts,
  total,
}: {
  topic: TopicId;
  posts: PostMeta[];
  counts: Record<TopicId, number>;
  total: number;
}) {
  const t = useTranslations("topics");
  const home = useTranslations("home");
  const articles = useTranslations("articles");
  const locale = useLocale() === "fr" ? "fr" : "en";
  const [sort, setSort] = useState<Sort>("newest");
  const [shown, setShown] = useState(PAGE);

  const ordered = useMemo(() => {
    const copy = [...posts];
    if (sort === "oldest") {
      copy.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    } else if (sort === "reading") {
      copy.sort((a, b) => a.readingMinutes - b.readingMinutes);
    } else {
      copy.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    }
    return copy;
  }, [posts, sort]);

  const visible = ordered.slice(0, shown);
  const topicTitle = t(`items.${topic}.title`);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Link href="/topics" className="chip">
          {home("allTopics")}
          <span className="font-mono text-[10px]">{total}</span>
        </Link>
        {TOPIC_IDS.map((id) => (
          <Link
            key={id}
            href={`/topics/${id}`}
            className="chip"
            data-active={id === topic}
            aria-current={id === topic ? "page" : undefined}
          >
            {t(`items.${id}.title`)}
            <span className="font-mono text-[10px]">{counts[id]}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <span id="topic-sort-label" className="eyebrow">
          {t("sort")}
        </span>
        <div
          role="radiogroup"
          aria-labelledby="topic-sort-label"
          className="inline-flex rounded-full border border-[var(--line)] bg-[var(--surface)] p-0.5"
        >
          {SORTS.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={sort === option}
              onClick={() => {
                setSort(option);
                setShown(PAGE);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                sort === option
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink2)] hover:text-[var(--ink)]"
              }`}
            >
              {t(option)}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-[var(--line2)] p-8 text-center text-sm text-[var(--ink3)]">
          {t("empty")}
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <ArticleCard
              key={post.slug}
              post={post}
              locale={locale}
              kindLabel={articles(`kinds.${post.kind}`)}
              topicLabel={topicTitle}
              minutesLabel={articles("minutes", { count: post.readingMinutes })}
              readMoreLabel={articles("readMore")}
            />
          ))}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="meta">
          {t("showing", {
            shown: visible.length,
            total: ordered.length,
            topic: topicTitle,
          })}
        </p>
        {shown < ordered.length && (
          <button
            type="button"
            className="btn-line rounded-full px-4 py-2 text-sm"
            onClick={() => setShown((count) => count + PAGE)}
          >
            {home("loadMore")}
          </button>
        )}
      </div>
    </div>
  );
}
