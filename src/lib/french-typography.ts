const NARROW_NBSP = "\u202f";

const SKIP_TAGS = new Set(["code", "pre", "kbd", "samp", "script", "style"]);
const SKIP_COMPONENTS = new Set(["CodeBlock", "Mermaid"]);

type HastNode = {
  type: string;
  tagName?: string;
  name?: string | null;
  value?: string;
  children?: HastNode[];
};

export function frenchSpacing(text: string): string {
  return text
    .replace(/[ \u00a0]+([;:!?»])/g, `${NARROW_NBSP}$1`)
    .replace(/«[ \u00a0]+/g, `«${NARROW_NBSP}`);
}

function walk(node: HastNode) {
  if (node.type === "element" && node.tagName && SKIP_TAGS.has(node.tagName)) {
    return;
  }
  if (node.name && SKIP_COMPONENTS.has(node.name)) {
    return;
  }
  if (node.type === "text" && typeof node.value === "string") {
    node.value = frenchSpacing(node.value);
    return;
  }
  node.children?.forEach(walk);
}

/** Rehype plugin: French typographic spacing before ; : ! ? and inside « ». */
export function rehypeFrenchTypography() {
  return (tree: HastNode) => walk(tree);
}
