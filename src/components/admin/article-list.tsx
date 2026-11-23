"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArticlePublishToggle } from "@/components/admin/article-publish-toggle";
import { ArticleKindBadge } from "@/components/article-kind-badge";
import { KIND_LABELS, TOPIC_LABELS } from "@/lib/admin-constants";
import { TOPIC_IDS } from "@/lib/journal";
import type { AdminPostSummary } from "@/lib/posts-admin";
import type { LocaleCode, TopicId } from "@/lib/types";

type StatusFilter = "all" | "published" | "draft";

type Props = {
  posts: AdminPostSummary[];
};

export function ArticleList({ posts }: Props) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [topic, setTopic] = useState<TopicId | "all">("all");
  const [missingOnly, setMissingOnly] = useState(false);

  const publishedCount = posts.filter((post) => !post.isDraft).length;
  const draftCount = posts.filter((post) => post.isDraft).length;
  const incompleteCount = posts.filter((post) => post.locales.length < 2).length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (status === "published" && post.isDraft) return false;
      if (status === "draft" && !post.isDraft) return false;
      if (topic !== "all" && post.topic !== topic) return false;
      if (missingOnly && post.locales.length >= 2) return false;
      if (!needle) return true;
      const haystack = [post.title, post.slug, post.excerpt, post.topic]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [missingOnly, posts, query, status, topic]);

  return (
    <div className="mt-8">
      <dl className="grid gap-3 sm:grid-cols-3">
        <Stat label="Published" value={publishedCount} />
        <Stat label="Drafts" value={draftCount} />
        <Stat label="Missing a translation" value={incompleteCount} />
      </dl>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block min-w-48 flex-1">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Search
          </span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, slug, excerpt"
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Status
          </span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className="mt-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm"
          >
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Topic
          </span>
          <select
            value={topic}
            onChange={(event) =>
              setTopic(event.target.value as TopicId | "all")
            }
            className="mt-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm"
          >
            <option value="all">All topics</option>
            {TOPIC_IDS.map((id) => (
              <option key={id} value={id}>
                {TOPIC_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={missingOnly}
            onChange={(event) => setMissingOnly(event.target.checked)}
          />
          Missing a translation
        </label>
      </div>

      {posts.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-[var(--border-subtle)] px-4 py-12 text-center text-[var(--text-muted)]">
          No articles yet. Create your first one.
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-[var(--border-subtle)] px-4 py-12 text-center text-[var(--text-muted)]">
          No articles match these filters.
        </p>
      ) : (
        <>
          <ul className="mt-4 space-y-3 md:hidden">
            {filtered.map((post) => (
              <li
                key={post.slug}
                className="rounded-2xl border border-[var(--border-subtle)] p-4"
              >
                <ArticleIdentity post={post} />
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ArticleKindBadge
                    kind={post.kind}
                    label={KIND_LABELS.en[post.kind]}
                  />
                  <LocaleChips locales={post.locales} />
                  <StatusPill isDraft={post.isDraft} />
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {post.topic ? TOPIC_LABELS[post.topic] : "No topic"} ·{" "}
                  {post.publishedAt}
                </p>
                <ArticleActions post={post} />
              </li>
            ))}
          </ul>

          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[var(--border-subtle)] md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
                <tr>
                  <th className="px-4 py-3 font-semibold text-[var(--text-muted)]">
                    Title
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--text-muted)]">
                    Kind
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--text-muted)]">
                    Topic
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--text-muted)]">
                    Locales
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--text-muted)]">
                    Date
                  </th>
                  <th className="px-4 py-3 font-semibold text-[var(--text-muted)]">
                    Status
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((post) => (
                  <tr
                    key={post.slug}
                    className="border-b border-[var(--border-subtle)] last:border-0"
                  >
                    <td className="px-4 py-4">
                      <ArticleIdentity post={post} />
                    </td>
                    <td className="px-4 py-4">
                      <ArticleKindBadge
                        kind={post.kind}
                        label={KIND_LABELS.en[post.kind]}
                      />
                    </td>
                    <td className="px-4 py-4 text-[var(--text-secondary)]">
                      {post.topic ? TOPIC_LABELS[post.topic] : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <LocaleChips locales={post.locales} />
                    </td>
                    <td className="px-4 py-4 text-[var(--text-secondary)]">
                      {post.publishedAt}
                    </td>
                    <td className="px-4 py-4">
                      <StatusPill isDraft={post.isDraft} />
                    </td>
                    <td className="px-4 py-4">
                      <ArticleActions post={post} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3">
      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
        {label}
      </dt>
      <dd className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
        {value}
      </dd>
    </div>
  );
}

function ArticleIdentity({ post }: { post: AdminPostSummary }) {
  return (
    <>
      <Link
        href={`/admin/posts/${post.slug}/edit`}
        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent-text)]"
      >
        {post.title}
      </Link>
      <p className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
        {post.slug}
      </p>
    </>
  );
}

function ArticleActions({ post }: { post: AdminPostSummary }) {
  const href = liveHref(post);
  return (
    <div className="mt-3 flex flex-wrap items-center justify-end gap-3 md:mt-0">
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
        >
          Live
        </a>
      )}
      <ArticlePublishToggle slug={post.slug} isDraft={post.isDraft} />
      <Link
        href={`/admin/posts/${post.slug}/edit`}
        className="text-sm font-semibold text-[var(--accent-text)] transition hover:underline"
      >
        Edit
      </Link>
    </div>
  );
}

function LocaleChips({ locales }: { locales: LocaleCode[] }) {
  return (
    <span className="inline-flex gap-1">
      {(["en", "fr"] as const).map((locale) => {
        const present = locales.includes(locale);
        return (
          <span
            key={locale}
            className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
              present
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200/95"
                : "border-[var(--border-subtle)] text-[var(--text-muted)]"
            }`}
          >
            {present ? locale : `${locale} missing`}
          </span>
        );
      })}
    </span>
  );
}

function StatusPill({ isDraft }: { isDraft: boolean }) {
  return isDraft ? (
    <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-200/95">
      Draft
    </span>
  ) : (
    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-200/95">
      Published
    </span>
  );
}

function liveHref(post: AdminPostSummary): string | null {
  if (post.isDraft) return null;
  if (post.locales.includes("en")) return `/articles/${post.slug}`;
  if (post.locales.includes("fr")) return `/fr/articles/${post.slug}`;
  return null;
}
