export type Heading = {
  id: string;
  text: string;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/`/g, "")
    .replace(/\[(.*?)\]\([^)]*\)/g, "$1")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** h2 ids aligned with rehype-slug / github-slugger (first plain, then -1). */
export function extractH2(markdown: string): Heading[] {
  const counts = new Map<string, number>();
  const headings: Heading[] = [];
  let inFence = false;

  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (!match) continue;

    const text = match[1]
      .replace(/\[(.*?)\]\([^)]*\)/g, "$1")
      .replace(/`/g, "")
      .trim();
    const base = slugify(text) || "section";
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    headings.push({
      id: seen === 0 ? base : `${base}-${seen}`,
      text,
    });
  }

  return headings;
}
