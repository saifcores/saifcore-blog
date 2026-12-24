"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { TriangleAlert } from "lucide-react";

type ConfirmOptions = {
  title: string;
  body?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
};

type Pending = ConfirmOptions & { resolve: (value: boolean) => void };

const ConfirmContext = createContext<
  ((options: ConfirmOptions) => Promise<boolean>) | null
>(null);

export function useConfirm() {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside ConfirmProvider");
  return confirm;
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) =>
        setPending((previous) => {
          previous?.resolve(false);
          return { ...options, resolve };
        }),
      ),
    [],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !pending) return;
    if (!dialog.open) dialog.showModal();
    // Destructive actions must not be one reflexive Enter away.
    if (pending.tone === "danger") cancelRef.current?.focus();
    else confirmRef.current?.focus();
  }, [pending]);

  function settle(value: boolean) {
    pending?.resolve(value);
    dialogRef.current?.close();
    setPending(null);
  }

  const danger = pending?.tone === "danger";

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        aria-describedby={pending?.body ? "confirm-body" : undefined}
        onCancel={(event) => {
          event.preventDefault();
          settle(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) settle(false);
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-[var(--shadow-lg)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        {pending ? (
          <div className="animate-sheet-in p-6">
            <div className="flex gap-4">
              {danger ? (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                  <TriangleAlert className="h-5 w-5" aria-hidden />
                </span>
              ) : null}
              <div className="min-w-0">
                <h2 id="confirm-title" className="text-base font-semibold">
                  {pending.title}
                </h2>
                {pending.body ? (
                  <p
                    id="confirm-body"
                    className="mt-2 text-sm leading-relaxed text-[var(--ink2)]"
                  >
                    {pending.body}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                ref={cancelRef}
                type="button"
                onClick={() => settle(false)}
                className="btn-line h-9 rounded-lg px-4 text-sm"
              >
                {pending.cancelLabel ?? "Cancel"}
              </button>
              <button
                ref={confirmRef}
                type="button"
                onClick={() => settle(true)}
                className={`inline-flex h-9 items-center rounded-lg px-4 text-sm font-semibold text-white transition-colors ${
                  danger
                    ? "bg-red-600 hover:bg-red-500"
                    : "bg-[var(--brand)] hover:bg-[var(--brand-hover)]"
                }`}
              >
                {pending.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </ConfirmContext.Provider>
  );
}
