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
  const dialogRef = useRef<HTMLDivElement>(null);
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

  const [resetKey, setResetKey] = useState({ open, query });
  if (resetKey.open !== open || resetKey.query !== query) {
    setResetKey({ open, query });
    setActive(0);
  }

  useEffect(() => {
    if (!open) return;
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      if (opener?.isConnected) opener.focus();
    };
  }, [open]);

  if (!open) return null;

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Tab") {
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'input, button:not([tabindex="-1"]), a[href]:not([tabindex="-1"])',
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }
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
        ref={dialogRef}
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
            role="combobox"
            aria-label={t("label")}
            aria-expanded={selectable > 0}
            aria-autocomplete="list"
            aria-controls={listId}
            aria-activedescendant={
              selectable > 0 ? `${listId}-${active}` : undefined
            }
            className="h-12 w-full bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink3)]"
          />
          <button
            type="button"
            onClick={closeSearch}
            aria-label={t("close")}
            className="font-mono text-[11px] text-[var(--ink3)]"
          >
            esc
          </button>
        </div>

        <div
          id={listId}
          role="listbox"
          aria-label={t("label")}
          className="max-h-[50vh] overflow-y-auto p-2"
        >
          {hits.articles.length > 0 && (
            <p
              aria-hidden
              className="px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--ink3)] uppercase"
            >
              {query.trim() ? t("articles") : t("recent")} · {hits.articles.length}
            </p>
          )}
          <ul
            role="group"
            aria-label={query.trim() ? t("articles") : t("recent")}
          >
            {hits.articles.map((article, index) => (
              <li
                key={article.slug}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
              >
                <Link
                  href={`/articles/${article.slug}`}
                  onClick={closeSearch}
                  tabIndex={-1}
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
              <p
                aria-hidden
                className="mt-2 px-2 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--ink3)] uppercase"
              >
                {t("tags")}
              </p>
              <ul role="group" aria-label={t("tags")}>
                {hits.tags.map((tag, index) => {
                  const itemIndex = hits.articles.length + index;
                  return (
                    <li
                      key={tag.tag}
                      id={`${listId}-${itemIndex}`}
                      role="option"
                      aria-selected={itemIndex === active}
                    >
                      <button
                        type="button"
                        tabIndex={-1}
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
        </div>

        <div className="max-h-[50vh] overflow-y-auto px-2">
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
