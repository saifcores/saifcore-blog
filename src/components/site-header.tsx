"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { useSearch } from "./search-provider";

type Props = {
  portfolioUrl: string;
  labels: {
    articles: string;
    topics: string;
    series: string;
    about: string;
    portfolio: string;
    search: string;
    menu: string;
    close: string;
    primary: string;
    language: string;
    localeEn: string;
    localeFr: string;
    localeShortEn: string;
    localeShortFr: string;
  };
};

const LINKS = [
  { href: "/", key: "articles" },
  { href: "/topics", key: "topics" },
  { href: "/series", key: "series" },
  { href: "/about", key: "about" },
] as const;

export function SiteHeader({ portfolioUrl, labels }: Props) {
  const pathname = usePathname();
  const tTheme = useTranslations("theme");
  const { openSearch } = useSearch();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const onArticle = /^\/articles\/[^/]+$/.test(pathname);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      if (!onArticle) return;
      const article = document.getElementById("article-body");
      if (!article) {
        setProgress(0);
        return;
      }
      const start = article.offsetTop - 80;
      const height = Math.max(article.offsetHeight - window.innerHeight * 0.4, 1);
      const value = Math.min(100, Math.max(0, ((window.scrollY - start) / height) * 100));
      setProgress(value);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onArticle, pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-150 ${
        scrolled || menuOpen
          ? "border-[var(--line)] bg-[color-mix(in_srgb,var(--bg)_80%,transparent)] backdrop-blur-[12px]"
          : "border-transparent bg-[var(--bg)]"
      }`}
    >
      <div className="page-container flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-baseline gap-1.5 text-[var(--ink)]">
          <span className="text-sm font-semibold tracking-tight">SAIFCORE</span>
          <span className="font-mono text-[11px] text-[var(--ink3)]">/ Blog</span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label={labels.primary}>
          {LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm ${
                  active ? "text-[var(--ink)]" : "text-[var(--ink3)] hover:text-[var(--ink)]"
                }`}
              >
                {labels[item.key]}
              </Link>
            );
          })}
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[var(--ink3)] hover:text-[var(--ink)]"
          >
            {labels.portfolio} ↗
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => openSearch()}
            className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-[var(--line)] px-2.5 text-sm text-[var(--ink2)] hover:border-[var(--line2)]"
          >
            <span className="hidden sm:inline">{labels.search}</span>
            <span className="sm:hidden" aria-hidden>
              ⌕
            </span>
            <kbd className="hidden font-mono text-[10px] text-[var(--ink3)] sm:inline">
              ⌘K
            </kbd>
          </button>
          <div className="hidden md:block">
            <LocaleSwitcher
              navLabel={labels.language}
              labels={{ en: labels.localeShortEn, fr: labels.localeShortFr }}
            />
          </div>
          <div className="hidden xl:block" aria-label={tTheme("toggle")}>
            <ThemeToggle />
          </div>
          <button
            type="button"
            className="inline-flex h-9 items-center rounded-[10px] border border-[var(--line)] px-2.5 text-sm lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? labels.close : labels.menu}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label={labels.primary}
          className="page-container flex flex-col gap-3 border-t border-[var(--line)] py-4 lg:hidden"
        >
          {LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="text-base text-[var(--ink)]">
              {labels[item.key]}
            </Link>
          ))}
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-base text-[var(--ink)]"
          >
            {labels.portfolio} ↗
          </a>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <LocaleSwitcher
              navLabel={labels.language}
              labels={{ en: labels.localeEn, fr: labels.localeFr }}
            />
            <ThemeToggle />
          </div>
        </nav>
      )}

      {onArticle && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--line)]" aria-hidden>
          <div
            className="h-full bg-[var(--acc)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </header>
  );
}
