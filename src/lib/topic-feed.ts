import { isTopicId } from "@/lib/journal";
import { getPublishedPosts } from "@/lib/posts";
import { buildRssFeed } from "@/lib/rss";
import { getSiteUrl } from "@/site";
import { getTranslations } from "next-intl/server";

export async function topicFeedResponse(locale: "en" | "fr", topic: string) {
  if (!isTopicId(topic)) {
    return new Response("Not found", { status: 404 });
  }

  const posts = (await getPublishedPosts(locale)).filter(
    (post) => post.topic === topic,
  );
  const t = await getTranslations({ locale, namespace: "topics" });
  const prefix = locale === "fr" ? "/fr" : "";
  const xml = buildRssFeed({
    siteUrl: getSiteUrl(),
    locale,
    channelTitle: `${t(`items.${topic}.title`)} — SAIFCORE Blog`,
    channelDescription: t(`items.${topic}.description`),
    posts,
    feedPath: `${prefix}/topics/${topic}/feed.xml`,
  });

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
