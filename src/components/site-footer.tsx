"use client";

import { useTranslations } from "next-intl";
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

  return (
    <footer className="border-t border-[var(--line)]">
      <div id="subscribe" className="page-container scroll-mt-24 py-12 sm:py-14">
        <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
          {t("subscribeTitle")}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--ink2)]">
          {t("tagline")}
        </p>
        <div className="mt-6 max-w-md">
          <SubscribeForm id="footer-email" showHint />
        </div>
      </div>
      <div className="page-container flex flex-col gap-3 border-t border-[var(--line)] py-6 text-sm text-[var(--ink3)] sm:flex-row sm:items-center sm:justify-between">
        <p>{t("rights", { year })}</p>
        <div className="flex flex-wrap gap-4">
          <a href="/feed.xml">{t("rss")} EN</a>
          <a href="/fr/feed.xml">{t("rss")} FR</a>
          <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
            {t("linkedin")}
          </a>
          <a href={githubUrl} target="_blank" rel="noopener noreferrer">
            {t("github")}
          </a>
          <a href={portfolioUrl} target="_blank" rel="noopener noreferrer">
            {t("portfolio")}
          </a>
        </div>
      </div>
    </footer>
  );
}
