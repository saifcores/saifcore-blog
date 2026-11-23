"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { searchEntries } from "@/lib/search";
import { TOPIC_IDS } from "@/lib/journal";
import { useSearch } from "./search-provider";

export function CommandPalette() {
  const t = useTranslations("search");
  const topics = useTranslations("topics.items");
  const kinds = useTranslations("articles.kinds");
  const { entries, open, query, setQuery, closeSearch, openSearch } = useSearch();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [active, setActive] = useState(0);
  const hits = useMemo(() => searchEntries(entries, query), [entries, query]);

  const selectable = hits.articles.length + hits.tags.length;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const meta = event.metaKey || event.ctrlKey;
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable;

      if (meta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) closeSearch();
        else openSearch();
        return;
      }

      if (!open && event.key === "/" && !typing && !meta) {
        event.preventDefault();
        openSearch();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeSearch, openSearch]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    setActive(0);
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) => (selectable === 0 ? 0 : (current + 1) % selectable));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) =>
        selectable === 0 ? 0 : (current - 1 + selectable) % selectable,
      );
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const article = hits.articles[active];
      if (article) {
        closeSearch();
        router.push(`/articles/${article.slug}`);
        return;
      }
      const tag = hits.tags[active - hits.articles.length];
      if (tag) setQuery(tag.tag);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-[var(--overlay)] px-4 pt-[12vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeSearch();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("label")}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-4">
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("placeholder")}
            aria-controls={listId}
            aria-activedescendant={
              selectable > 0 ? `${listId}-${active}` : undefined
            }
            className="h-12 w-full bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink3)]"
          />
          <button
            type="button"
            onClick={closeSearch}
            className="font-mono text-[11px] text-[var(--ink3)]"
          >
            esc
          </button>
        </div>

        <div id={listId} className="max-h-[50vh] overflow-y-auto p-2">
          {hits.articles.length > 0 && (
            <p className="px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--ink3)] uppercase">
              {query.trim() ? t("articles") : t("recent")} · {hits.articles.length}
            </p>
          )}
          <ul>
            {hits.articles.map((article, index) => (
              <li key={article.slug}>
                <Link
                  id={`${listId}-${index}`}
                  href={`/articles/${article.slug}`}
                  onClick={closeSearch}
                  data-active={index === active}
                  className="flex items-baseline justify-between gap-4 rounded-xl px-2 py-2 text-sm data-[active=true]:bg-[var(--subtle)]"
                >
                  <span className="min-w-0">
                    <span className="mr-2 font-mono text-[10px] tracking-wide text-[var(--acc)] uppercase">
                      {kinds(article.kind)}
                    </span>
                    <span className="text-[var(--ink)]">{article.title}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--ink3)]">
                    ↵
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {hits.tags.length > 0 && (
            <>
              <p className="mt-2 px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--ink3)] uppercase">
                {t("tags")}
              </p>
              <ul>
                {hits.tags.map((tag, index) => {
                  const itemIndex = hits.articles.length + index;
                  return (
                    <li key={tag.tag}>
                      <button
                        id={`${listId}-${itemIndex}`}
                        type="button"
                        data-active={itemIndex === active}
                        onClick={() => setQuery(tag.tag)}
                        className="flex w-full items-baseline justify-between rounded-xl px-2 py-2 text-left text-sm data-[active=true]:bg-[var(--subtle)]"
                      >
                        <span className="font-mono text-[var(--ink)]">
                          #{tag.tag}
                        </span>
                        <span className="text-[var(--ink3)]">
                          {t("tagCount", { count: tag.count })}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          {query.trim() && hits.articles.length === 0 && hits.tags.length === 0 && (
            <div className="px-3 py-6">
              <p className="font-mono text-[11px] text-[var(--ink3)]">0</p>
              <p className="mt-2 text-sm text-[var(--ink)]">
                {t("empty", { query: query.trim() })}
              </p>
              <p className="mt-2 text-sm text-[var(--ink2)]">{t("hint")}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {TOPIC_IDS.map((topic) => (
                  <Link
                    key={topic}
                    href={`/topics/${topic}`}
                    onClick={closeSearch}
                    className="chip"
                  >
                    {topics(`${topic}.title`)}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-4 border-t border-[var(--line)] px-4 py-2 font-mono text-[10px] text-[var(--ink3)]">
          <span>↑↓ {t("navigate")}</span>
          <span>↵ {t("open")}</span>
        </div>
      </div>
    </div>
  );
}
