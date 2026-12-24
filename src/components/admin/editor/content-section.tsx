import { useId } from "react";
import { MDX_COMPONENTS_HELP } from "@/lib/admin-constants";

export function ContentSection({
  content,
  localeLabel,
  onChange,
}: {
  content: string;
  localeLabel: string;
  onChange: (content: string) => void;
}) {
  const id = useId();
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <header className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <div>
          <h2 id={`${id}-title`} className="text-sm font-semibold text-[var(--ink)]">
            Content
          </h2>
          <p className="mt-0.5 text-xs text-[var(--ink3)]">
            MDX body for the {localeLabel} edition.
          </p>
        </div>
        <span className="font-mono text-[11px] text-[var(--ink3)]">
          {words} words · ~{Math.max(1, Math.round(words / 230))} min
        </span>
      </header>
      <label htmlFor={id} className="sr-only">
        MDX body ({localeLabel})
      </label>
      <textarea
        id={id}
        value={content}
        onChange={(event) => onChange(event.target.value)}
        rows={24}
        className="block w-full resize-y border-0 bg-[var(--code)] px-5 py-4 font-mono text-sm leading-relaxed text-slate-200 outline-none focus:ring-2 focus:ring-[var(--ring)] focus:ring-inset"
        spellCheck={false}
      />
      <details className="border-t border-[var(--line)]">
        <summary className="cursor-pointer px-5 py-3 text-sm font-medium text-[var(--ink2)] hover:text-[var(--ink)]">
          MDX cheat sheet
        </summary>
        <pre className="max-h-80 overflow-auto px-5 pb-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--ink3)]">
          {MDX_COMPONENTS_HELP}
        </pre>
      </details>
    </section>
  );
}
