"use client";

import { useEffect, useState } from "react";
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

    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.5] },
    );

    for (const node of nodes) observer.observe(node);

    const onScroll = () => {
      const article = document.getElementById("article-body");
      if (!article) return;
      const start = article.offsetTop - 80;
      const height = Math.max(article.offsetHeight - window.innerHeight * 0.4, 1);
      setProgress(
        Math.min(100, Math.max(0, ((window.scrollY - start) / height) * 100)),
      );
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  const left = Math.max(1, Math.round(readingMinutes * (1 - progress / 100)));
  const activeIndex = Math.max(
    1,
    headings.findIndex((heading) => heading.id === active) + 1,
  );

  const list = (
    <ol className="space-y-2">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            data-active={heading.id === active}
            className="block text-sm text-[var(--ink3)] data-[active=true]:text-[var(--ink)]"
            onClick={() => setOpen(false)}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="contents">
      {placement !== "rail" && (
        <div className={placement === "both" ? "lg:hidden" : undefined}>
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span>{t("onThisPage")}</span>
            <span className="font-mono text-[11px] text-[var(--ink3)]">
              {t("sections", { current: activeIndex, count: headings.length })}
            </span>
          </button>
          {open && <div className="mt-3 px-1">{list}</div>}
        </div>
      )}

      {placement !== "inline" && (
        <aside className={`sticky top-24 hidden lg:block ${railClassName}`}>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--ink3)] uppercase">
            {t("onThisPage")}
          </p>
          <div className="mt-4">{list}</div>
          <p className="mt-6 font-mono text-[11px] text-[var(--ink3)]">
            {t("readProgress", {
              progress: Math.round(progress),
              minutes: left,
            })}
          </p>
          <a href="#main-content" className="mt-3 inline-block text-sm text-[var(--acc)]">
            {t("backToTop")}
          </a>
        </aside>
      )}
    </div>
  );
}
