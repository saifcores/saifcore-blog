"use client";

import Image from "next/image";
import { ArrowUpRight, Rss } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { GithubIcon, LinkedinIcon } from "./brand-icons";
import { SubscribeForm } from "./subscribe-form";

type Props = {
  year: number;
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
};

const linkClass =
  "inline-flex items-center gap-2 text-sm text-[var(--ink2)] transition-colors hover:text-[var(--ink)]";

export function SiteFooter({
  year,
  portfolioUrl,
  linkedinUrl,
  githubUrl,
}: Props) {
  const t = useTranslations("footer");

  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--surface)]">
      <div className="page-container grid gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div
          id="subscribe"
          className="scroll-mt-24 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-6 sm:p-8"
        >
          <p className="eyebrow">{t("subscribeTitle")}</p>
          <h2 className="h2 mt-3 max-w-md text-[var(--ink)]">
            {t("subscribeHeadline")}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink2)]">
            {t("tagline")}
          </p>
          <div className="mt-6">
            <SubscribeForm id="footer-email" showHint />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          <div>
            <h3 className="eyebrow">{t("read")}</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/" className={linkClass}>
                  {t("articles")}
                </Link>
              </li>
              <li>
                <Link href="/topics" className={linkClass}>
                  {t("topics")}
                </Link>
              </li>
              <li>
                <Link href="/series" className={linkClass}>
                  {t("series")}
                </Link>
              </li>
              <li>
                <Link href="/about" className={linkClass}>
                  {t("about")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="eyebrow">{t("connectLabel")}</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <LinkedinIcon className="h-3.5 w-3.5" />
                  {t("linkedin")}
                </a>
              </li>
              <li>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  {t("github")}
                </a>
              </li>
              <li>
                <a
                  href={portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  {t("portfolio")}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="eyebrow">{t("feeds")}</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a href="/feed.xml" className={linkClass}>
                  <Rss className="h-3.5 w-3.5" aria-hidden />
                  {t("rss")} · EN
                </a>
              </li>
              <li>
                <a href="/fr/feed.xml" className={linkClass}>
                  <Rss className="h-3.5 w-3.5" aria-hidden />
                  {t("rss")} · FR
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--line)]">
        <div className="page-container flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/profile.png"
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 rounded-md object-cover"
            />
            <p className="text-sm text-[var(--ink3)]">{t("rights", { year })}</p>
          </div>
          <p className="meta">{t("colophon")}</p>
        </div>
      </div>
    </footer>
  );
}
