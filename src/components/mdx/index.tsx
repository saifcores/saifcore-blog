import { Children, isValidElement } from "react";
import type { MDXComponents } from "mdx/types";
import { Adr } from "./adr";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { DesignNote } from "./design-note";
import { DocumentOutline } from "./document-outline";
import { Drawio } from "./drawio";
import { extractMdxText, isMermaidPre } from "./extract-mdx-text";
import { Mermaid } from "./mermaid";

export const mdxComponents: MDXComponents = {
  Adr,
  Callout,
  CodeBlock,
  DesignNote,
  DocumentOutline,
  Drawio,
  Mermaid,
  h2: (props) => (
    <h2
      className="mt-10 scroll-mt-28 text-2xl font-semibold tracking-tight text-[var(--ink)] first:mt-0 sm:text-[1.75rem]"
      {...props}
    />
  ),
  h3: (props) => (
    <h3
      className="mt-6 scroll-mt-28 text-lg font-semibold tracking-tight text-[var(--ink)] first:mt-0"
      {...props}
    />
  ),
  p: (props) => (
    <p className="leading-[1.75] text-[var(--ink)]" {...props} />
  ),
  ul: (props) => (
    <ul
      className="list-disc space-y-2 pl-5 text-[var(--ink)] marker:text-[var(--accent-blue)]"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="list-decimal space-y-2 pl-5 text-[var(--ink)] marker:text-[var(--accent-blue)]"
      {...props}
    />
  ),
  li: (props) => <li className="leading-relaxed" {...props} />,
  strong: (props) => (
    <strong className="font-semibold text-[var(--text-primary)]" {...props} />
  ),
  a: (props) => (
    <a
      className="text-accent underline-offset-2 transition hover:underline"
      {...props}
    />
  ),
  table: ({ children, ...props }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  th: (props) => (
    <th
      className="border-b border-[var(--border-subtle)] py-2.5 pr-4 text-left font-semibold text-[var(--text-primary)]"
      {...props}
    />
  ),
  td: (props) => (
    <td
      className="border-b border-[var(--border-subtle)] py-2.5 pr-4 align-top text-[var(--ink)]"
      {...props}
    />
  ),
  pre: (props) => {
    if (isMermaidPre(props.children)) {
      const child = Children.toArray(props.children)[0];
      if (isValidElement<{ children?: React.ReactNode }>(child)) {
        const chart = extractMdxText(child.props.children);
        return <Mermaid chart={chart} />;
      }
    }

    return (
      <pre
        className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-code)] p-4 text-[13px] leading-relaxed"
        {...props}
      />
    );
  },
  code: (props) => (
    <code
      className="font-mono text-[var(--text-secondary)] [tab-size:2]"
      {...props}
    />
  ),
};
