"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Menu, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeToggle } from "./theme-toggle";
import { useSearch } from "./search-provider";
import { useShortcutLabel } from "./shortcut-label";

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

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ portfolioUrl, labels }: Props) {
  const pathname = usePathname();
  const tTheme = useTranslations("theme");
  const { openSearch } = useSearch();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const shortcut = useShortcutLabel();
  const onArticle = /^\/articles\/[^/]+$/.test(pathname);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((was) => (was ? y > 4 : y > 24));
      if (!onArticle) return;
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
      setProgress(
        Math.min(100, Math.max(0, ((window.scrollY - start) / height) * 100)),
      );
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
    const header = headerRef.current;
    const toggle = toggleRef.current;
    header?.querySelector<HTMLElement>("#mobile-nav a")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuPath(null);
        toggle?.focus();
        return;
      }
      if (event.key !== "Tab" || !header) return;
      const items = Array.from(
        header.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const elevated = scrolled || menuOpen;

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 border-b backdrop-blur-xl backdrop-saturate-150 transition-[border-color,background-color] duration-300 ${
        elevated
          ? "border-[var(--line)] bg-[var(--header)]"
          : "border-transparent bg-[var(--bg)]"
      }`}
    >
      <div
        className={`page-container grid grid-cols-[1fr_auto] items-center gap-3 transition-[height] duration-300 lg:grid-cols-[auto_1fr_auto] ${
          scrolled ? "h-14" : "h-[4.5rem]"
        }`}
      >
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg text-[var(--ink)]"
        >
          <Image
            src="/profile.png"
            alt=""
            width={40}
            height={40}
            className={`rounded-lg object-cover ring-1 ring-[var(--line)] transition-all duration-300 ${
              scrolled ? "h-8 w-8" : "h-10 w-10"
            }`}
          />
          <span className="min-w-0 leading-tight">
            <span className="block text-sm font-semibold tracking-tight">
              SAIFCORE
            </span>
            <span className="block truncate font-mono text-[10.5px] tracking-wide text-[var(--ink3)]">
              {labels.tagline}
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center justify-center gap-1 lg:flex"
          aria-label={labels.primary}
        >
          {LINKS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors after:absolute after:inset-x-3 after:-bottom-px after:h-px after:origin-left after:bg-[var(--acc)] after:transition-transform after:duration-300 ${
                  active
                    ? "text-[var(--ink)] after:scale-x-100"
                    : "text-[var(--ink3)] after:scale-x-0 hover:text-[var(--ink)]"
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
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[var(--ink3)] transition-colors hover:text-[var(--ink)]"
          >
            {labels.portfolio}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </nav>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => openSearch()}
            aria-label={labels.search}
            aria-keyshortcuts="Meta+K Control+K"
            className="inline-flex h-9 w-9 items-center justify-center gap-2 rounded-full text-[var(--ink2)] transition-colors hover:bg-[var(--subtle)] hover:text-[var(--ink)] xl:w-auto xl:justify-start xl:border xl:border-[var(--line)] xl:bg-[var(--surface)] xl:pr-1.5 xl:pl-3 xl:hover:border-[var(--line2)]"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span className="hidden text-sm text-[var(--ink3)] xl:inline">
              {labels.search}
            </span>
            <kbd className="hidden rounded-md border border-[var(--line)] bg-[var(--subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink3)] xl:inline">
              {shortcut}
            </kbd>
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
          <a
            href="#subscribe"
            className="btn-accent hidden h-9 rounded-full px-4 text-sm lg:inline-flex"
          >
            {labels.subscribe}
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-[var(--subtle)] lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? labels.close : labels.menu}
            onClick={() => setMenuPath(menuOpen ? null : pathname)}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Menu className="h-5 w-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label={labels.primary}
          className="animate-sheet-in absolute inset-x-0 top-full flex h-[calc(100dvh-100%)] flex-col overflow-y-auto border-t border-[var(--line)] bg-[var(--bg)] px-6 pt-8 pb-10 lg:hidden"
        >
          <ul className="flex flex-col">
            {LINKS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} className="border-b border-[var(--line)]">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between py-4 text-2xl font-semibold tracking-tight ${
                      active ? "text-[var(--ink)]" : "text-[var(--ink2)]"
                    }`}
                  >
                    {labels[item.key]}
                    {active ? (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--acc)]"
                        aria-hidden
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
            <li className="border-b border-[var(--line)]">
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-4 text-2xl font-semibold tracking-tight text-[var(--ink2)]"
              >
                {labels.portfolio}
                <ArrowUpRight className="h-5 w-5" aria-hidden />
              </a>
            </li>
          </ul>
          <a
            href="#subscribe"
            className="btn-accent mt-8 w-full rounded-full px-6 py-3 text-base"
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
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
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
          className="absolute inset-x-0 -bottom-px h-0.5 bg-transparent"
          aria-hidden
        >
          <div
            className="h-full bg-[var(--acc)] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </header>
  );
}
