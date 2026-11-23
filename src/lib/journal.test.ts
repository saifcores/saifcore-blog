import assert from "node:assert/strict";
import test from "node:test";
import {
  featuredPost,
  isTopicId,
  readEditorial,
  relatedPosts,
  seriesPosts,
  startHerePosts,
} from "./journal";
import type { PostMeta } from "./types";

function post(partial: Partial<PostMeta> & Pick<PostMeta, "slug">): PostMeta {
  return {
    title: partial.slug,
    excerpt: "",
    kind: "writing",
    publishedAt: "2026-01-01",
    coverImage: "/cover.svg",
    readingTime: "4 min read",
    readingMinutes: 4,
    ...partial,
  };
}

test("readEditorial keeps a known topic and a slug-shaped series", () => {
  const editorial = readEditorial({
    topic: "payments",
    series: "payment-states-that-lie",
    seriesPart: "2",
    featured: true,
    startHere: 1,
  });

  assert.equal(editorial.topic, "payments");
  assert.equal(editorial.series, "payment-states-that-lie");
  assert.equal(editorial.seriesPart, 2);
  assert.equal(editorial.featured, true);
  assert.equal(editorial.startHere, 1);
});

test("readEditorial drops unknown topics and malformed series", () => {
  const editorial = readEditorial({
    topic: "crypto",
    series: "Payment States",
    seriesPart: 0,
    featured: "yes",
  });

  assert.equal(editorial.topic, undefined);
  assert.equal(editorial.series, undefined);
  assert.equal(editorial.seriesPart, undefined);
  assert.equal(editorial.featured, undefined);
  assert.equal(isTopicId("payments"), true);
  assert.equal(isTopicId("crypto"), false);
});

test("related posts keep unseriesed essays", () => {
  const current = post({ slug: "current", topic: "payments" });
  const sameTopic = post({
    slug: "same",
    topic: "payments",
    publishedAt: "2026-03-01",
  });
  const other = post({
    slug: "other",
    topic: "architecture",
    publishedAt: "2026-04-01",
  });

  const related = relatedPosts([current, sameTopic, other], current, 3);
  assert.deepEqual(
    related.map((item) => item.slug),
    ["same", "other"],
  );
});

test("series order follows part number and start-here follows its index", () => {
  const posts = [
    post({ slug: "b", series: "payment-states-that-lie", seriesPart: 2 }),
    post({ slug: "a", series: "payment-states-that-lie", seriesPart: 1 }),
    post({ slug: "late", startHere: 2, publishedAt: "2026-02-01" }),
    post({ slug: "early", startHere: 1, publishedAt: "2026-05-01" }),
    post({ slug: "featured", featured: true, publishedAt: "2026-01-01" }),
    post({ slug: "newer", publishedAt: "2026-06-01" }),
  ];

  assert.deepEqual(
    seriesPosts(posts, "payment-states-that-lie").map((item) => item.slug),
    ["a", "b"],
  );
  assert.deepEqual(
    startHerePosts(posts).map((item) => item.slug),
    ["early", "late"],
  );
  assert.equal(featuredPost(posts)?.slug, "featured");
});
