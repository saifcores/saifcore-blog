"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { MDX_LABELS, type MdxLabels } from "./labels";

type Props = {
  title?: string;
  language?: string;
  labels?: MdxLabels;
  children: React.ReactNode;
};

export function CodeFrame({
  title,
  language,
  labels = MDX_LABELS.en,
  children,
}: Props) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const text = preRef.current?.innerText ?? "";
    try {
      await navigator.clipboard.writeText(text.replace(/\n$/, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <figure className="code-frame overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--code)] shadow-[inset_0_1px_0_var(--line-code)]">
      <figcaption className="flex items-center justify-between gap-3 border-b border-[var(--line-code)] py-1.5 pr-1.5 pl-4">
        <span className="min-w-0 truncate text-xs font-medium text-slate-400">
          {title ?? (
            <span className="font-mono tracking-wide uppercase">
              {language ?? labels.code}
            </span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {title && language ? (
            <span className="font-mono text-[10px] tracking-wide text-slate-500 uppercase">
              {language}
            </span>
          ) : null}
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? labels.copied : labels.copyCode}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 font-mono text-[11px] text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden />
            )}
            <span aria-live="polite">
              {copied ? labels.copied : labels.copy}
            </span>
          </button>
        </span>
      </figcaption>
      <pre
        ref={preRef}
        className="overflow-x-auto p-4 text-[13px] leading-relaxed [tab-size:2]"
      >
        {children}
      </pre>
    </figure>
  );
}
