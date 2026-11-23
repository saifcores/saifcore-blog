"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArticleCard } from "@/components/article-card";
import { TOPIC_IDS } from "@/lib/journal";
import type { PostMeta, TopicId } from "@/lib/types";

type Sort = "newest" | "oldest" | "reading";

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

      <label className="mt-6 flex items-center gap-2 text-sm text-[var(--ink2)]">
        <span>{t("sort")}</span>
        <select
          value={sort}
          onChange={(event) => {
            setSort(event.target.value as Sort);
            setShown(PAGE);
          }}
          className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1"
        >
          <option value="newest">{t("newest")}</option>
          <option value="oldest">{t("oldest")}</option>
          <option value="reading">{t("reading")}</option>
        </select>
      </label>

      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--ink3)]">{t("empty")}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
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

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] text-[var(--ink3)]">
          {t("showing", {
            shown: visible.length,
            total: ordered.length,
            topic: topicTitle,
          })}
        </p>
        {shown < ordered.length && (
          <button
            type="button"
            className="btn-line px-4 py-2 text-sm"
            onClick={() => setShown((count) => count + PAGE)}
          >
            {home("loadMore")}
          </button>
        )}
      </div>
    </div>
  );
}
