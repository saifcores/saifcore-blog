import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { hasLocale, type Locale } from "next-intl";
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from "next-intl/server";
import { notFound } from "next/navigation";
import { Analytics } from "@vercel/analytics/react";
import { CommandPalette } from "@/components/command-palette";
import { SearchProvider } from "@/components/search-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { routing } from "@/i18n/routing";
import { toSearchEntry } from "@/lib/format";
import { getPublishedPosts } from "@/lib/posts";
import { DEFAULT_OG_IMAGE } from "@/seo";
import {
  getGithubUrl,
  getLinkedinUrl,
  getPortfolioUrl,
  getSiteUrl,
} from "@/site";

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#f0f2f6" },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "meta",
  });

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("title"),
      template: "%s | SAIFCORE Blog",
    },
    description: t("description"),
    applicationName: "SAIFCORE Blog",
    icons: {
      icon: [{ url: "/icon.png", sizes: "32x32", type: "image/png" }],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      siteName: "SAIFCORE Blog",
      type: "website",
      images: [
        { url: DEFAULT_OG_IMAGE, width: 800, height: 800, alt: "SAIFCORE" },
      ],
    },
    twitter: {
      card: "summary",
      images: [DEFAULT_OG_IMAGE],
    },
    alternates: {
      types: {
        "application/rss+xml": [
          { url: "/feed.xml", title: "SAIFCORE Blog RSS (EN)" },
          { url: "/fr/feed.xml", title: "SAIFCORE Blog RSS (FR)" },
        ],
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const tCommon = await getTranslations("common");
  const tNav = await getTranslations("nav");
  const loc = locale === "fr" ? "fr" : "en";
  const posts = await getPublishedPosts(loc);
  const portfolioUrl = getPortfolioUrl();

  return (
    <>
      <NextIntlClientProvider messages={messages}>
        <ThemeProvider>
          <SearchProvider entries={posts.map(toSearchEntry)}>
            <a
              href="#main-content"
              className="fixed left-4 top-4 z-100 -translate-y-16 rounded-lg bg-[var(--accent-blue)] px-4 py-2 text-sm font-semibold text-white opacity-0 transition focus:translate-y-0 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
            >
              {tCommon("skipToContent")}
            </a>
            <div className="flex min-h-full flex-col">
              <SiteHeader
                portfolioUrl={portfolioUrl}
                labels={{
                  home: tNav("home"),
                  topics: tNav("topics"),
                  series: tNav("series"),
                  about: tNav("about"),
                  portfolio: tNav("portfolio"),
                  search: tNav("search"),
                  menu: tNav("menu"),
                  close: tNav("close"),
                  primary: tNav("primary"),
                  language: tNav("language"),
                  localeEn: tNav("localeEn"),
                  localeFr: tNav("localeFr"),
                  localeShortEn: tNav("localeShortEn"),
                  localeShortFr: tNav("localeShortFr"),
                  tagline: tNav("tagline"),
                  subscribe: tNav("subscribe"),
                }}
              />
              {children}
              <SiteFooter
                year={new Date().getFullYear()}
                portfolioUrl={portfolioUrl}
                linkedinUrl={getLinkedinUrl()}
                githubUrl={getGithubUrl()}
              />
            </div>
            <CommandPalette />
          </SearchProvider>
        </ThemeProvider>
      </NextIntlClientProvider>
      <Analytics />
    </>
  );
}
