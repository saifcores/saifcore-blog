import { ExternalLink, Loader2, Save, Trash2 } from "lucide-react";

type Props = {
  mode: "create" | "edit";
  isDirty: boolean;
  isSaving: boolean;
  isDraft: boolean;
  liveHref?: string;
  onSave: () => void;
  onPublishToggle: () => void;
  onDelete: () => void;
};

export function ActionBar({
  mode,
  isDirty,
  isSaving,
  isDraft,
  liveHref,
  onSave,
  onPublishToggle,
  onDelete,
}: Props) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-8 border-t border-[var(--line)] bg-[var(--bg)]/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <p
          className="mr-auto inline-flex items-center gap-2 text-sm text-[var(--ink2)]"
          aria-live="polite"
        >
          <span
            aria-hidden
            className={`h-2 w-2 rounded-full ${
              isDirty ? "bg-amber-400" : "bg-emerald-400"
            }`}
          />
          {isDirty ? "Unsaved changes" : "All changes saved"}
        </p>

        {mode === "edit" && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isSaving}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/10 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Delete</span>
          </button>
        )}
        {liveHref && (
          <a
            href={liveHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[var(--ink2)] transition-colors hover:bg-[var(--subtle)] hover:text-[var(--ink)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">View live</span>
          </a>
        )}
        {mode === "edit" && (
          <button
            type="button"
            onClick={onPublishToggle}
            disabled={isSaving}
            className="btn-line h-9 rounded-lg px-4 text-sm disabled:opacity-50"
          >
            {isDraft ? "Publish" : "Unpublish"}
          </button>
        )}
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          aria-keyshortcuts="Meta+S Control+S"
          className="btn-accent h-9 rounded-lg px-4 text-sm disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Save className="h-4 w-4" aria-hidden />
          )}
          {isSaving ? "Saving…" : mode === "create" ? "Create article" : "Save"}
          <kbd className="ml-1 hidden rounded bg-white/15 px-1.5 py-0.5 font-mono text-[10px] sm:inline">
            ⌘S
          </kbd>
        </button>
      </div>
    </div>
  );
}
