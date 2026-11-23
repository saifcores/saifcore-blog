"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArticleCard } from "@/components/article-card";
import { TOPIC_IDS } from "@/lib/journal";
import type { PostMeta, TopicId } from "@/lib/types";

const PAGE = 6;

export function WritingList({ posts }: { posts: PostMeta[] }) {
  const t = useTranslations("home");
  const articles = useTranslations("articles");
  const topics = useTranslations("topics.items");
  const locale = useLocale() === "fr" ? "fr" : "en";
  const [topic, setTopic] = useState<TopicId | "all">("all");
  const [shown, setShown] = useState(PAGE);

  const filtered = useMemo(
    () =>
      topic === "all" ? posts : posts.filter((post) => post.topic === topic),
    [posts, topic],
  );
  const visible = filtered.slice(0, shown);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="chip"
          data-active={topic === "all"}
          onClick={() => {
            setTopic("all");
            setShown(PAGE);
          }}
        >
          {t("allTopics")}
        </button>
        {TOPIC_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="chip"
            data-active={topic === id}
            onClick={() => {
              setTopic(id);
              setShown(PAGE);
            }}
          >
            {topics(`${id}.title`)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--ink3)]">{t("empty")}</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {visible.map((post, index) => (
            <ArticleCard
              key={post.slug}
              post={post}
              locale={locale}
              heading="h3"
              priority={index === 0}
              kindLabel={articles(`kinds.${post.kind}`)}
              topicLabel={
                post.topic ? topics(`${post.topic}.title`) : undefined
              }
              minutesLabel={articles("minutes", { count: post.readingMinutes })}
              readMoreLabel={articles("readMore")}
            />
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] text-[var(--ink3)]">
          {t("showing", { shown: visible.length, total: filtered.length })}
        </p>
        {shown < filtered.length && (
          <button
            type="button"
            className="btn-line px-4 py-2 text-sm"
            onClick={() => setShown((count) => count + PAGE)}
          >
            {t("loadMore")}
          </button>
        )}
      </div>
    </div>
  );
}
