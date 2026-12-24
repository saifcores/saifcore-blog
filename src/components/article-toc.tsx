"use client";

import { useEffect, useState } from "react";
import { ArrowUp, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Heading } from "@/lib/headings";

export function ArticleToc({
  headings,
  readingMinutes,
  placement = "both",
  railClassName = "",
}: {
  headings: Heading[];
  readingMinutes: number;
  placement?: "inline" | "rail" | "both";
  railClassName?: string;
}) {
  const t = useTranslations("articles");
  const [active, setActive] = useState(headings[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const nodes = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((node): node is HTMLElement => node !== null);

    const update = () => {
      const line = window.innerHeight * 0.3;
      let current = nodes[0]?.id ?? "";
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= line) current = node.id;
        else break;
      }
      setActive(current);

      const article = document.getElementById("article-body");
      if (!article) return;
      const start = article.offsetTop - 80;
      const height = Math.max(
        article.offsetHeight - window.innerHeight * 0.4,
        1,
      );
      setProgress(
        Math.min(100, Math.max(0, ((window.scrollY - start) / height) * 100)),
      );
    };

    const observer = new IntersectionObserver(update, {
      rootMargin: "0px 0px -70% 0px",
    });
    for (const node of nodes) observer.observe(node);

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  const left = Math.max(1, Math.round(readingMinutes * (1 - progress / 100)));
  const activeIndex = Math.max(
    1,
    headings.findIndex((heading) => heading.id === active) + 1,
  );

  const list = (rail: boolean) => (
    <ol className={rail ? "border-l border-[var(--line)]" : "space-y-1"}>
      {headings.map((heading) => {
        const isActive = heading.id === active;
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              aria-current={isActive ? "location" : undefined}
              className={
                rail
                  ? `-ml-px block border-l-2 py-1.5 pl-4 text-[13px] leading-snug transition-colors ${
                      isActive
                        ? "border-[var(--acc)] font-medium text-[var(--ink)]"
                        : "border-transparent text-[var(--ink3)] hover:text-[var(--ink)]"
                    }`
                  : `block rounded-lg px-2 py-1.5 text-sm transition-colors ${
                      isActive
                        ? "bg-[var(--subtle)] text-[var(--ink)]"
                        : "text-[var(--ink2)] hover:text-[var(--ink)]"
                    }`
              }
              onClick={() => setOpen(false)}
            >
              {heading.text}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <div className="contents">
      {placement !== "rail" && (
        <div
          className={`rounded-2xl border border-[var(--line)] bg-[var(--surface)] ${
            placement === "both" ? "xl:hidden" : ""
          }`}
        >
          <button
            type="button"
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-[var(--ink)]"
            aria-expanded={open}
            aria-controls="toc-inline"
            onClick={() => setOpen((value) => !value)}
          >
            <span>{t("onThisPage")}</span>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[var(--ink3)]">
                {t("sections", { current: activeIndex, count: headings.length })}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--ink3)] transition-transform ${open ? "rotate-180" : ""}`}
                aria-hidden
              />
            </span>
          </button>
          {open && (
            <div id="toc-inline" className="border-t border-[var(--line)] p-2">
              {list(false)}
            </div>
          )}
        </div>
      )}

      {placement !== "inline" && (
        <nav
          aria-label={t("onThisPage")}
          className={`sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-y-auto xl:block ${railClassName}`}
        >
          <p className="eyebrow">{t("onThisPage")}</p>
          <div className="mt-4">{list(true)}</div>
          <div className="mt-6 h-1 overflow-hidden rounded-full bg-[var(--line)]">
            <div
              className="h-full rounded-full bg-[var(--acc)] transition-[width] duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="meta mt-2">
            {t("readProgress", {
              progress: Math.round(progress),
              minutes: left,
            })}
          </p>
          <a
            href="#main-content"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-[var(--ink2)] transition-colors hover:text-[var(--acc)]"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden />
            {t("backToTop")}
          </a>
        </nav>
      )}
    </div>
  );
}
