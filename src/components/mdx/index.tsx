import { Children, isValidElement } from "react";
import type { MDXComponents } from "mdx/types";
import { Adr } from "./adr";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { CodeFrame } from "./code-frame";
import { DesignNote } from "./design-note";
import { DocumentOutline } from "./document-outline";
import { Drawio } from "./drawio";
import { extractMdxText, isMermaidPre } from "./extract-mdx-text";
import { MDX_LABELS, type MdxLocale } from "./labels";
import { Mermaid } from "./mermaid";

function codeLanguage(children: React.ReactNode): string | undefined {
  const child = Children.toArray(children)[0];
  if (!isValidElement<{ className?: string }>(child)) return undefined;
  return /language-([\w-]+)/.exec(child.props.className ?? "")?.[1];
}

export function getMdxComponents(locale: MdxLocale = "en"): MDXComponents {
  const labels = MDX_LABELS[locale];

  return {
    ...baseComponents,
    CodeBlock: (props: React.ComponentProps<typeof CodeBlock>) => (
      <CodeBlock labels={labels} {...props} />
    ),
    Drawio: (props: React.ComponentProps<typeof Drawio>) => (
      <Drawio labels={labels} {...props} />
    ),
    Mermaid: (props: React.ComponentProps<typeof Mermaid>) => (
      <Mermaid fallbackLabel={labels.mermaidDiagram} {...props} />
    ),
    pre: (props) => {
      if (isMermaidPre(props.children)) {
        const child = Children.toArray(props.children)[0];
        if (isValidElement<{ children?: React.ReactNode }>(child)) {
          const chart = extractMdxText(child.props.children);
          return (
            <Mermaid chart={chart} fallbackLabel={labels.mermaidDiagram} />
          );
        }
      }

      return (
        <CodeFrame language={codeLanguage(props.children)} labels={labels}>
          {props.children}
        </CodeFrame>
      );
    },
  };
}

const baseComponents: MDXComponents = {
  Adr,
  Callout,
  DesignNote,
  DocumentOutline,
  h2: (props) => (
    <h2
      className="text-2xl font-semibold tracking-tight text-balance text-[var(--ink)] sm:text-[1.75rem]"
      {...props}
    />
  ),
  h3: (props) => (
    <h3
      className="mt-2 text-lg font-semibold tracking-tight text-[var(--ink)] sm:text-xl"
      {...props}
    />
  ),
  p: (props) => (
    <p className="leading-[1.75] text-pretty text-[var(--ink)]" {...props} />
  ),
  ul: (props) => (
    <ul
      className="list-disc space-y-2 pl-5 text-[var(--ink)] marker:text-[var(--brand)]"
      {...props}
    />
  ),
  ol: (props) => (
    <ol
      className="list-decimal space-y-2 pl-5 text-[var(--ink)] marker:font-mono marker:text-sm marker:text-[var(--brand)]"
      {...props}
    />
  ),
  li: (props) => <li className="pl-1 leading-relaxed" {...props} />,
  strong: (props) => (
    <strong className="font-semibold text-[var(--ink)]" {...props} />
  ),
  table: ({ children, ...props }) => (
    <div className="overflow-x-auto rounded-2xl border border-[var(--line)]">
      <table className="w-full border-collapse text-left text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  th: (props) => (
    <th
      className="border-b border-[var(--line)] bg-[var(--subtle)] px-4 py-2.5 text-left font-semibold text-[var(--ink)]"
      {...props}
    />
  ),
  td: (props) => (
    <td
      className="border-b border-[var(--line)] px-4 py-2.5 align-top text-[var(--ink)]"
      {...props}
    />
  ),
  code: (props) => <code className="font-mono" {...props} />,
};
