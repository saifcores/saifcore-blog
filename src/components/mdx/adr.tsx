type AdrProps = {
  status: string;
  context: string;
  decision: string;
  consequences: string;
  statusLabel?: string;
  contextLabel?: string;
  decisionLabel?: string;
  consequencesLabel?: string;
};

export function Adr({
  status,
  context,
  decision,
  consequences,
  statusLabel = "Status",
  contextLabel = "Context",
  decisionLabel = "Decision",
  consequencesLabel = "Consequences",
}: AdrProps) {
  const sections = [
    { label: contextLabel, body: context },
    { label: decisionLabel, body: decision, emphasis: true },
    { label: consequencesLabel, body: consequences },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--subtle)] px-5 py-3 sm:px-6">
        <span className="eyebrow">ADR</span>
        <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--ok)_35%,transparent)] bg-[color-mix(in_srgb,var(--ok)_10%,transparent)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ok)]">
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
          {statusLabel} · {status}
        </span>
      </div>
      <dl className="divide-y divide-[var(--line)]">
        {sections.map((section) => (
          <div
            key={section.label}
            className="grid gap-2 px-5 py-5 sm:grid-cols-[10rem_1fr] sm:gap-6 sm:px-6"
          >
            <dt className="eyebrow pt-1">{section.label}</dt>
            <dd
              className={`leading-relaxed text-[var(--ink)] ${
                section.emphasis ? "font-medium" : ""
              }`}
            >
              {section.body}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
