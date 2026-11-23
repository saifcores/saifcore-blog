import type { SearchEntry } from "./types";

export type TagHit = {
  tag: string;
  count: number;
};

export type SearchHits = {
  articles: SearchEntry[];
  tags: TagHit[];
};

function normalize(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function isSubsequence(query: string, value: string): boolean {
  let index = 0;
  for (const char of value) {
    if (char === query[index]) index += 1;
    if (index === query.length) return true;
  }
  return query.length === 0;
}

export function searchEntries(entries: SearchEntry[], query: string): SearchHits {
  const needle = normalize(query.trim());
  const tagCounts = new Map<string, number>();

  for (const entry of entries) {
    for (const tag of entry.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  if (!needle) {
    return {
      articles: entries.slice(0, 6),
      tags: [],
    };
  }

  const articles = entries
    .map((entry) => {
      const title = normalize(entry.title);
      const excerpt = normalize(entry.excerpt);
      const tags = entry.tags.map((tag) => normalize(tag));
      let score = 0;

      if (title.includes(needle)) score += 12;
      if (title.startsWith(needle)) score += 4;
      if (tags.some((tag) => tag.includes(needle))) score += 8;
      if (excerpt.includes(needle)) score += 3;
      if (
        score === 0 &&
        isSubsequence(needle.replace(/\s/g, ""), title.replace(/\s/g, ""))
      ) {
        score += 2;
      }

      return { entry, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .map((item) => item.entry);

  const tags = [...tagCounts.entries()]
    .filter(([tag]) => normalize(tag).includes(needle))
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 5);

  return { articles, tags };
}
