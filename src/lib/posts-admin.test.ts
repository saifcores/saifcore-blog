import assert from "node:assert/strict";
import test from "node:test";
import matter from "gray-matter";
import { parseAdminFrontmatter, serializePost } from "./posts-admin";
import { validateFrontmatter } from "./post-validation";
import type { PostFrontmatter } from "./types";

const SAMPLE = `---
title: Idempotency in mobile money payments
excerpt: A payment can arrive twice.
kind: writing
publishedAt: "2026-11-23"
tags:
  - payments
relatedProjects:
  - pan-african-payment-sdk
cover: /images/articles/idempotence-mobile-money.jpg
topic: payments
series: payment-states-that-lie
seriesPart: 2
featured: true
startHere: 1
---

Body stays.
`;

test("editorial frontmatter survives parse then serialize", () => {
  const parsed = matter(SAMPLE);
  const frontmatter = parseAdminFrontmatter(parsed.data);
  const serialized = serializePost(frontmatter, parsed.content);
  const again = matter(serialized);
  const roundTrip = parseAdminFrontmatter(again.data);

  assert.equal(roundTrip.topic, "payments");
  assert.equal(roundTrip.series, "payment-states-that-lie");
  assert.equal(roundTrip.seriesPart, 2);
  assert.equal(roundTrip.featured, true);
  assert.equal(roundTrip.startHere, 1);
  assert.equal(roundTrip.cover, "/images/articles/idempotence-mobile-money.jpg");
  assert.match(again.content, /Body stays/);
});

test("serialize omits unset editorial fields", () => {
  const frontmatter: PostFrontmatter = {
    title: "Plain note",
    excerpt: "No shelf.",
    kind: "writing",
    publishedAt: "2026-11-23",
    tags: [],
    relatedProjects: [],
  };

  const serialized = serializePost(frontmatter, "Hi\n");

  assert.doesNotMatch(serialized, /^topic:/m);
  assert.doesNotMatch(serialized, /^series:/m);
  assert.doesNotMatch(serialized, /^featured:/m);
  assert.doesNotMatch(serialized, /^startHere:/m);
});

test("validateFrontmatter rejects unknown editorial values", () => {
  const errors = validateFrontmatter({
    title: "Title",
    excerpt: "Excerpt",
    kind: "writing",
    publishedAt: "2026-11-23",
    topic: "crypto" as PostFrontmatter["topic"],
    series: "Not A Slug",
    seriesPart: 0,
    startHere: 1.5,
  });

  assert.deepEqual(
    errors.map((error) => error.field),
    ["topic", "series", "seriesPart", "startHere"],
  );
});
