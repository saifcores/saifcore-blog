"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useConfirm } from "./confirm-dialog";
import { readJson } from "./read-json";
import { useToast } from "./toast";

type Props = {
  slug: string;
  isDraft: boolean;
};

export function ArticlePublishToggle({ slug, isDraft }: Props) {
  const router = useRouter();
  const confirm = useConfirm();
  const toast = useToast();
  const [isPending, setIsPending] = useState(false);

  async function handleToggle() {
    const nextDraft = !isDraft;
    const label = nextDraft ? "unpublish" : "publish";
    const action = `${label[0].toUpperCase()}${label.slice(1)}`;
    const confirmed = await confirm({
      title: `${action} “${slug}”?`,
      body: nextDraft
        ? "The article leaves the public site in every locale until you publish it again."
        : "The article goes live on the public site in every locale that has content.",
      confirmLabel: action,
      tone: nextDraft ? "danger" : "default",
    });
    if (!confirmed) return;

    setIsPending(true);
    try {
      const response = await fetch(`/api/admin/posts/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: nextDraft }),
      });

      if (!response.ok) {
        const data = await readJson<{
          error?: string;
          errors?: { message: string }[];
        }>(response);
        toast(
          data.errors?.[0]?.message ?? data.error ?? `Failed to ${label}.`,
          "error",
        );
        return;
      }

      toast(nextDraft ? `“${slug}” unpublished.` : `“${slug}” is live.`);
      router.refresh();
    } catch {
      toast(`Network error while trying to ${label}.`, "error");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className="rounded-lg px-2 py-1 text-sm font-medium text-[var(--ink2)] transition-colors hover:bg-[var(--subtle)] hover:text-[var(--ink)] disabled:opacity-50"
    >
      {isPending ? "…" : isDraft ? "Publish" : "Unpublish"}
    </button>
  );
}
