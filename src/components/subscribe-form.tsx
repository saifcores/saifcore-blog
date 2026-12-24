"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { LocaleCode } from "@/lib/types";

type Status = "idle" | "invalid" | "success" | "unavailable";

type Props = {
  id?: string;
  compact?: boolean;
  showHint?: boolean;
  showEdition?: boolean;
};

export function SubscribeForm({
  id = "subscribe-email",
  compact = false,
  showHint = false,
  showEdition = false,
}: Props) {
  const t = useTranslations("subscribe");
  const home = useTranslations("home");
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [edition, setEdition] = useState<LocaleCode>(
    locale === "fr" ? "fr" : "en",
  );
  const [status, setStatus] = useState<Status>("idle");
  const [pending, setPending] = useState(false);
  const [company, setCompany] = useState("");

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("invalid");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, locale: edition, company }),
      });
      const body = (await response.json()) as { ok?: boolean; error?: string };
      if (body.ok) {
        setStatus("success");
        return;
      }
      setStatus(body.error === "invalid" ? "invalid" : "unavailable");
    } catch {
      setStatus("unavailable");
    } finally {
      setPending(false);
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className={compact ? "text-sm" : "max-w-md text-sm"}
      >
        <p className="font-medium text-[var(--ink)]">{t("successTitle")}</p>
        <p className="mt-1 text-[var(--ink2)]">
          {t.rich("successBody", {
            email,
            settled: (chunks) => <StatusWord>{chunks}</StatusWord>,
          })}
        </p>
        <button
          type="button"
          className="mt-3 text-sm font-medium text-[var(--acc)]"
          onClick={() => setStatus("idle")}
        >
          {t("change")}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="relative max-w-md" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor={id}>
          {t("email")}
        </label>
        <input
          id={id}
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          placeholder={t("email")}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          aria-invalid={status === "invalid"}
          aria-describedby={status === "invalid" ? `${id}-error` : undefined}
          className="h-11 min-w-0 flex-1 rounded-xl border border-[var(--line2)] bg-[var(--surface)] px-3.5 text-sm text-[var(--ink)] outline-none transition placeholder:text-[var(--ink3)] focus:border-[var(--acc)] focus:ring-4 focus:ring-[var(--ring)]/25 aria-[invalid=true]:border-[var(--fail)]"
        />
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="btn-accent h-11 px-5 text-sm disabled:cursor-wait disabled:opacity-60"
        >
          {t("submit")}
        </button>
      </div>
      <div className="absolute -left-[10000px] h-0 w-0 overflow-hidden" aria-hidden>
        <input
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          name="company"
        />
      </div>
      {showEdition && (
        <label className="mt-3 flex items-center gap-2 text-sm text-[var(--ink2)]">
          <span>{home("edition")}</span>
          <select
            value={edition}
            onChange={(event) => setEdition(event.target.value as LocaleCode)}
            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2 py-1 text-sm text-[var(--ink)]"
          >
            <option value="en">English</option>
            <option value="fr">Français</option>
          </select>
        </label>
      )}
      {showHint && (
        <p className="mt-2 text-sm text-[var(--ink3)]">{t("hint")}</p>
      )}
      <div aria-live="polite">
        {status === "invalid" && (
          <p id={`${id}-error`} className="mt-2 text-sm text-[var(--fail)]">
            {t("invalid")}
          </p>
        )}
        {status === "unavailable" && (
          <p className="mt-2 text-sm text-[var(--fail)]">{t("unavailable")}</p>
        )}
      </div>
    </form>
  );
}

function StatusWord({ children }: { children: React.ReactNode }) {
  return <span className="status status-settled">{children}</span>;
}
