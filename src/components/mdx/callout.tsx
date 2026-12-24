import { Info, TriangleAlert } from "lucide-react";

type CalloutProps = {
  variant?: "info" | "warning";
  children: React.ReactNode;
};

export function Callout({ variant = "info", children }: CalloutProps) {
  const warning = variant === "warning";
  const Icon = warning ? TriangleAlert : Info;

  return (
    <aside
      className={`flex gap-3 rounded-2xl border px-4 py-4 text-[15px] leading-relaxed text-[var(--ink)] sm:px-5 ${
        warning
          ? "border-amber-500/30 bg-amber-500/[0.07]"
          : "border-[color-mix(in_srgb,var(--acc)_30%,transparent)] bg-[color-mix(in_srgb,var(--acc)_7%,transparent)]"
      }`}
    >
      <Icon
        className={`mt-1 h-4 w-4 shrink-0 ${
          warning ? "text-amber-600 dark:text-amber-400" : "text-[var(--acc)]"
        }`}
        aria-hidden
      />
      <div className="min-w-0 [&>p+p]:mt-3">{children}</div>
    </aside>
  );
}
