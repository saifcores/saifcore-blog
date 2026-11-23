"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SubscribeForm } from "./subscribe-form";

type Props = {
  year: number;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
};

export function SiteFooter({
  year,
  portfolioUrl,
  linkedinUrl,
  githubUrl,
}: Props) {
  const t = useTranslations("footer");
  const pathname = usePathname();
  const isHome = pathname === "/";

  if (!isHome) {
    return (
      <footer className="border-t border-[var(--line)]">
        <div className="page-container flex flex-col gap-6 py-8">
          <SubscribeForm id="footer-email" compact />
          <div className="flex flex-col gap-3 text-sm text-[var(--ink3)] sm:flex-row sm:items-center sm:justify-between">
            <p>
              <span className="font-semibold text-[var(--ink)]">SAIFCORE</span>
              <span className="font-mono"> / Blog</span>
              <span> · {t("rights", { year })}</span>
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="/feed.xml">{t("rss")} EN</a>
              <a href="/fr/feed.xml">{t("rss")} FR</a>
              <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                {t("linkedin")} ↗
              </a>
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                {t("github")} ↗
              </a>
              <a href={portfolioUrl} target="_blank" rel="noopener noreferrer">
                {t("portfolio")} ↗
              </a>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--line)]">
      <div className="page-container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-sm font-semibold tracking-tight">
            SAIFCORE <span className="font-mono font-normal text-[var(--ink3)]">/ Blog</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--ink2)]">
            {t("tagline")}
          </p>
          <div className="mt-6">
            <SubscribeForm id="footer-home-email" compact showHint />
          </div>
        </div>
        <nav aria-label={t("read")}>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--ink3)] uppercase">
            {t("read")}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/">{t("articles")}</Link></li>
            <li><Link href="/topics">{t("topics")}</Link></li>
            <li><Link href="/series">{t("series")}</Link></li>
            <li><a href="/feed.xml">{t("rss")} EN</a></li>
            <li><a href="/fr/feed.xml">{t("rss")} FR</a></li>
          </ul>
        </nav>
        <nav aria-label={t("author")}>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--ink3)] uppercase">
            {t("author")}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/about">{t("about")}</Link></li>
            <li>
              <a href={portfolioUrl} target="_blank" rel="noopener noreferrer">
                {t("portfolio")} ↗
              </a>
            </li>
            <li>
              <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
                {t("linkedin")} ↗
              </a>
            </li>
            <li>
              <a href={githubUrl} target="_blank" rel="noopener noreferrer">
                {t("github")} ↗
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="page-container border-t border-[var(--line)] py-4 text-xs text-[var(--ink3)]">
        {t("rights", { year })}
      </div>
    </footer>
  );
}
