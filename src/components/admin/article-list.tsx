"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, FileText, Plus, Search, SquarePen } from "lucide-react";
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

  const filterKey = missingOnly ? "missing" : status;
  const stats = [
    { key: "all", label: "All articles", value: posts.length },
    { key: "published", label: "Published", value: publishedCount },
    { key: "draft", label: "Drafts", value: draftCount },
    { key: "missing", label: "Missing a translation", value: incompleteCount },
  ] as const;
  const hasFilters =
    query.trim() !== "" || status !== "all" || topic !== "all" || missingOnly;

  function applyStat(key: (typeof stats)[number]["key"]) {
    if (key === "missing") {
      setStatus("all");
      setMissingOnly(true);
      return;
    }
    setMissingOnly(false);
    setStatus(key);
  }

  function clearFilters() {
    setQuery("");
    setStatus("all");
    setTopic("all");
    setMissingOnly(false);
  }

  return (
    <div className="mt-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const active = filterKey === stat.key;
          return (
            <button
              key={stat.key}
              type="button"
              aria-pressed={active}
              onClick={() => applyStat(stat.key)}
              className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
                active
                  ? "border-[var(--acc)] bg-[color-mix(in_srgb,var(--acc)_8%,transparent)]"
                  : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line2)]"
              }`}
            >
              <span className="block text-xs font-medium text-[var(--ink3)]">
                {stat.label}
              </span>
              <span className="mt-1 block text-2xl font-semibold tracking-tight text-[var(--ink)]">
                {stat.value}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search articles</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink3)]"
            aria-hidden
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title, slug, excerpt"
            className="h-10 w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] pr-3 pl-9 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink3)] focus:border-[var(--acc)]"
          />
        </label>
        <label>
          <span className="sr-only">Topic</span>
          <select
            value={topic}
            onChange={(event) =>
              setTopic(event.target.value as TopicId | "all")
            }
            className="h-10 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)]"
          >
            <option value="all">All topics</option>
            {TOPIC_IDS.map((id) => (
              <option key={id} value={id}>
                {TOPIC_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="h-10 rounded-xl px-3 text-sm text-[var(--ink2)] transition-colors hover:bg-[var(--subtle)] hover:text-[var(--ink)]"
          >
            Clear filters
          </button>
        ) : null}
        <p className="ml-auto font-mono text-xs text-[var(--ink3)]">
          {filtered.length} / {posts.length}
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[var(--line2)] px-4 py-16 text-center">
          <FileText className="h-8 w-8 text-[var(--ink3)]" aria-hidden />
          <p className="mt-4 font-medium text-[var(--ink)]">No articles yet</p>
          <p className="mt-1 text-sm text-[var(--ink3)]">
            Write the first essay in English, French, or both.
          </p>
          <Link
            href="/admin/posts/new"
            className="btn-accent mt-6 h-10 rounded-xl px-4 text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden />
            New article
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[var(--line2)] px-4 py-12 text-center">
          <p className="font-medium text-[var(--ink)]">
            No articles match these filters
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 text-sm font-medium text-[var(--acc)] hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <ul className="mt-4 space-y-3 md:hidden">
            {filtered.map((post) => (
              <li
                key={post.slug}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"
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
                <p className="mt-2 text-xs text-[var(--ink3)]">
                  {post.topic ? TOPIC_LABELS[post.topic] : "No topic"} ·{" "}
                  <PostDate iso={post.publishedAt} />
                </p>
                <ArticleActions post={post} />
              </li>
            ))}
          </ul>

          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--line)] bg-[var(--subtle)] text-xs">
                <tr>
                  <th className="px-4 py-3 font-medium text-[var(--ink3)]">
                    Title
                  </th>
                  <th className="px-4 py-3 font-medium text-[var(--ink3)]">
                    Kind
                  </th>
                  <th className="px-4 py-3 font-medium text-[var(--ink3)]">
                    Topic
                  </th>
                  <th className="px-4 py-3 font-medium text-[var(--ink3)]">
                    Locales
                  </th>
                  <th className="px-4 py-3 font-medium text-[var(--ink3)]">
                    Date
                  </th>
                  <th className="px-4 py-3 font-medium text-[var(--ink3)]">
                    Status
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((post) => (
                  <tr
                    key={post.slug}
                    className="border-b border-[var(--line)] transition-colors last:border-0 hover:bg-[var(--subtle)]"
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
                    <td className="px-4 py-4 text-[var(--ink2)]">
                      {post.topic ? TOPIC_LABELS[post.topic] : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <LocaleChips locales={post.locales} />
                    </td>
                    <td className="px-4 py-4 text-[var(--ink2)]">
                      <PostDate iso={post.publishedAt} />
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

function ArticleIdentity({ post }: { post: AdminPostSummary }) {
  return (
    <>
      <Link
        href={`/admin/posts/${post.slug}/edit`}
        className="font-medium text-[var(--ink)] hover:text-[var(--acc)]"
      >
        {post.title}
      </Link>
      <p className="mt-0.5 font-mono text-xs text-[var(--ink3)]">
        {post.slug}
      </p>
    </>
  );
}

function ArticleActions({ post }: { post: AdminPostSummary }) {
  const href = liveHref(post);
  return (
    <div className="mt-3 flex flex-wrap items-center justify-end gap-1 md:mt-0">
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View “${post.title}” live`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-[var(--ink2)] transition-colors hover:bg-[var(--subtle)] hover:text-[var(--ink)]"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          Live
        </a>
      )}
      <ArticlePublishToggle slug={post.slug} isDraft={post.isDraft} />
      <Link
        href={`/admin/posts/${post.slug}/edit`}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-[var(--acc)] transition-colors hover:bg-[var(--subtle)]"
      >
        <SquarePen className="h-3.5 w-3.5" aria-hidden />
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
                : "border-[var(--line)] text-[var(--ink3)]"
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
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${
        isDraft
          ? "border-amber-500/35 bg-amber-500/10 text-amber-200/95"
          : "border-emerald-500/35 bg-emerald-500/10 text-emerald-200/95"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {isDraft ? "Draft" : "Published"}
    </span>
  );
}

const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const DAY = 86_400_000;

function relativeDate(iso: string): string {
  const days = Math.round((new Date(`${iso}T12:00:00`).getTime() - Date.now()) / DAY);
  if (Math.abs(days) < 7) return relativeFormat.format(days, "day");
  if (Math.abs(days) < 60) return relativeFormat.format(Math.round(days / 7), "week");
  if (Math.abs(days) < 365) return relativeFormat.format(Math.round(days / 30), "month");
  return relativeFormat.format(Math.round(days / 365), "year");
}

function PostDate({ iso }: { iso: string }) {
  return (
    <time dateTime={iso} title={iso} suppressHydrationWarning>
      {relativeDate(iso)}
    </time>
  );
}

function liveHref(post: AdminPostSummary): string | null {
  if (post.isDraft) return null;
  if (post.locales.includes("en")) return `/articles/${post.slug}`;
  if (post.locales.includes("fr")) return `/fr/articles/${post.slug}`;
  return null;
}
