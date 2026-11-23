import type { MetadataRoute } from "next";
import { SERIES_CATALOG, TOPIC_IDS } from "@/lib/journal";
import { getAllPostParams } from "@/lib/posts";
import { getSiteUrl } from "@/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/fr`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];

  for (const path of ["/topics", "/series", "/about"]) {
    entries.push(
      {
        url: `${siteUrl}${path}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
      },
      {
        url: `${siteUrl}/fr${path}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.7,
      },
    );
  }

  for (const topic of TOPIC_IDS) {
    entries.push(
      {
        url: `${siteUrl}/topics/${topic}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      },
      {
        url: `${siteUrl}/fr/topics/${topic}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      },
    );
  }

  for (const series of SERIES_CATALOG) {
    entries.push(
      {
        url: `${siteUrl}/series/${series.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      },
      {
        url: `${siteUrl}/fr/series/${series.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      },
    );
  }

  for (const { locale, slug } of await getAllPostParams()) {
    const prefix = locale === "en" ? "" : `/${locale}`;
    entries.push({
      url: `${siteUrl}${prefix}/articles/${slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
