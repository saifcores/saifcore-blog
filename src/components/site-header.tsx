"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { useSearch } from "./search-provider";

type Props = {
  portfolioUrl: string;
  labels: {
    home: string;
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
    tagline: string;
    subscribe: string;
  };
};

const LINKS = [
  { href: "/", key: "home" },
  { href: "/topics", key: "topics" },
  { href: "/series", key: "series" },
  { href: "/about", key: "about" },
] as const;

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      className="h-5 w-5"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

export function SiteHeader({ portfolioUrl, labels }: Props) {
  const pathname = usePathname();
  const tTheme = useTranslations("theme");
  const { openSearch } = useSearch();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [progress, setProgress] = useState(0);
  const onArticle = /^\/articles\/[^/]+$/.test(pathname);

  useEffect(() => {
    if (!onArticle) return;

    const onScroll = () => {
      const article = document.getElementById("article-body");
      if (!article) {
        setProgress(0);
        return;
      }
      const start = article.offsetTop - 80;
      const height = Math.max(
        article.offsetHeight - window.innerHeight * 0.4,
        1,
      );
      const value = Math.min(
        100,
        Math.max(0, ((window.scrollY - start) / height) * 100),
      );
      setProgress(value);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onArticle, pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const linkClass = (href: string) => {
    const active =
      href === "/"
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`);
    return active
      ? "text-[var(--ink)]"
      : "text-[var(--ink3)] hover:text-[var(--ink)]";
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg)]">
      <div className="page-container grid h-[4.5rem] grid-cols-[1fr_auto] items-center gap-3 lg:grid-cols-[auto_1fr_auto]">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 text-[var(--ink)]"
        >
          <Image
            src="/profile.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-md object-cover"
          />
          <span className="min-w-0 leading-tight">
            <span className="block text-sm font-semibold tracking-tight">
              SAIFCORE
            </span>
            <span className="block truncate text-[11px] text-[var(--ink3)]">
              {labels.tagline}
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center justify-center gap-4 xl:gap-6 lg:flex"
          aria-label={labels.primary}
        >
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={
                (
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`)
                )
                  ? "page"
                  : undefined
              }
              className={`text-sm font-medium ${linkClass(item.href)}`}
            >
              {labels[item.key]}
            </Link>
          ))}
          <a
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[var(--ink3)] hover:text-[var(--ink)]"
          >
            {labels.portfolio}
          </a>
        </nav>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => openSearch()}
            aria-label={labels.search}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink2)] hover:bg-[var(--surface)] hover:text-[var(--ink)]"
          >
            <SearchIcon />
          </button>
          <div className="hidden lg:block">
            <LocaleSwitcher
              navLabel={labels.language}
              labels={{ en: labels.localeShortEn, fr: labels.localeShortFr }}
            />
          </div>
          <div className="hidden lg:block" aria-label={tTheme("toggle")}>
            <ThemeToggle />
          </div>
          <div className="hidden lg:block">
            <a
              href="#subscribe"
              className="btn-accent inline-flex h-9 rounded-full px-4 text-sm"
            >
              {labels.subscribe}
            </a>
          </div>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? labels.close : labels.menu}
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label={labels.primary}
          className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 flex flex-col items-center overflow-y-auto bg-[var(--bg)] px-6 py-12 lg:hidden"
        >
          <ul className="flex flex-col items-center gap-6">
            {LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`text-3xl font-semibold tracking-tight ${linkClass(item.href)}`}
                >
                  {labels[item.key]}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-3xl font-semibold tracking-tight text-[var(--ink)]"
              >
                {labels.portfolio}
              </a>
            </li>
          </ul>
          <a
            href="#subscribe"
            className="btn-accent mt-10 w-full max-w-md rounded-full px-6 py-3 text-lg"
            onClick={(event) => {
              event.preventDefault();
              setMenuPath(null);
              window.setTimeout(() => {
                history.replaceState(null, "", "#subscribe");
                document
                  .getElementById("subscribe")
                  ?.scrollIntoView({ behavior: "smooth" });
              }, 0);
            }}
          >
            {labels.subscribe}
          </a>
          <div className="mt-8 flex flex-col items-center gap-4">
            <LocaleSwitcher
              navLabel={labels.language}
              labels={{ en: labels.localeEn, fr: labels.localeFr }}
            />
            <ThemeToggle />
          </div>
        </nav>
      )}

      {onArticle && (
        <div
          className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--line)]"
          aria-hidden
        >
          <div
            className="h-full bg-[var(--acc)]"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </header>
  );
}
