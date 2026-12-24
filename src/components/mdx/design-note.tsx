import { Lightbulb } from "lucide-react";

type DesignNoteProps = {
  children: React.ReactNode;
};

export function DesignNote({ children }: DesignNoteProps) {
  return (
    <aside className="flex gap-3 rounded-r-2xl border-l-2 border-[var(--brand)] bg-[var(--subtle)] py-4 pr-5 pl-4 leading-relaxed text-[var(--ink)]">
      <Lightbulb
        className="mt-1.5 h-4 w-4 shrink-0 text-[var(--acc)]"
        aria-hidden
      />
      <div className="min-w-0 [&>p+p]:mt-3">{children}</div>
    </aside>
  );
}
