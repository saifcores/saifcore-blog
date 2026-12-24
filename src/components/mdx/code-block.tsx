import { CodeFrame } from "./code-frame";
import type { MdxLabels } from "./labels";

type CodeBlockProps = {
  title?: string;
  language?: string;
  labels?: MdxLabels;
  children: string;
};

export function CodeBlock({ title, language, labels, children }: CodeBlockProps) {
  return (
    <CodeFrame title={title} language={language} labels={labels}>
      <code className="font-mono">{children}</code>
    </CodeFrame>
  );
}
