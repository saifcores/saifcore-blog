"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { LinkedinIcon, XIcon } from "./brand-icons";

type Props = {
  url: string;
  title: string;
  layout?: "row" | "rail";
};

const noopSubscribe = () => () => {};
const canNativeShare = () => typeof navigator.share === "function";
const serverCanShare = () => false;

export function ShareActions({ url, title, layout = "row" }: Props) {
  const t = useTranslations("share");
  const [copied, setCopied] = useState(false);
  const nativeShare = useSyncExternalStore(
    noopSubscribe,
    canNativeShare,
    serverCanShare,
  );
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const rail = layout === "rail";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const button =
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink2)] transition-colors hover:border-[var(--line2)] hover:text-[var(--ink)]";

  return (
    <div
      className={rail ? "flex flex-col items-start gap-2" : "flex items-center gap-2"}
    >
      <p className={rail ? "eyebrow mb-2" : "sr-only"}>{t("label")}</p>
      <button
        type="button"
        onClick={copyLink}
        className={button}
        aria-label={copied ? t("copied") : t("copy")}
        title={copied ? t("copied") : t("copy")}
      >
        {copied ? (
          <Check className="h-4 w-4 text-[var(--ok)]" aria-hidden />
        ) : (
          <Link2 className="h-4 w-4" aria-hidden />
        )}
      </button>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={button}
        aria-label={t("linkedin")}
        title={t("linkedin")}
      >
        <LinkedinIcon className="h-3.5 w-3.5" />
      </a>
      <a
        href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className={button}
        aria-label={t("x")}
        title={t("x")}
      >
        <XIcon className="h-3.5 w-3.5" />
      </a>
      {nativeShare ? (
        <button
          type="button"
          onClick={() => navigator.share({ title, url }).catch(() => {})}
          className={button}
          aria-label={t("native")}
          title={t("native")}
        >
          <Share2 className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {copied ? t("copied") : ""}
      </span>
    </div>
  );
}
