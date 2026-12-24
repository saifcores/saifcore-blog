import { useId } from "react";
import type { PostFrontmatter } from "@/lib/types";

export type FieldValue = PostFrontmatter[keyof PostFrontmatter];

export type SectionProps = {
  frontmatter: PostFrontmatter;
  onChange: (field: keyof PostFrontmatter, value: FieldValue) => void;
  errorFor: (field: string) => string | undefined;
};

export const FIELD_CLASS =
  "mt-1.5 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--ink3)] focus:border-[var(--acc)] focus:ring-4 focus:ring-[var(--ring)]/20 aria-[invalid=true]:border-red-500/60 disabled:opacity-40";

export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)]"
    >
      <header className="border-b border-[var(--line)] px-5 py-4">
        <h2 id={`${id}-title`} className="text-sm font-semibold text-[var(--ink)]">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs text-[var(--ink3)]">{description}</p>
        ) : null}
      </header>
      <div className="grid gap-4 p-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

type FieldProps = {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  wide?: boolean;
  aside?: React.ReactNode;
  children: (props: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby"?: string;
  }) => React.ReactNode;
};

export function Field({ label, hint, error, wide, aside, children }: FieldProps) {
  const id = useId();
  const describedBy =
    [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-[var(--ink2)]">
          {label}
        </label>
        {aside}
      </div>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy,
      })}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-[var(--ink3)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  wide,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  wide?: boolean;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--line)] p-3 transition-colors hover:border-[var(--line2)] ${
        wide ? "sm:col-span-2" : ""
      }`}
    >
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative mt-0.5 inline-flex h-5 w-9 shrink-0 rounded-full bg-[var(--line2)] transition-colors peer-checked:bg-[var(--brand)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--ring)] after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-[var(--ink)]">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-xs text-[var(--ink3)]">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}

export function splitList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function optionalNumber(raw: string): number | undefined {
  if (!raw.trim()) return undefined;
  return Number(raw);
}
