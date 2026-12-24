"use client";

import { useEffect, useState } from "react";
import type { GitHubCmsDiagnostics } from "@/lib/github-content";

export function ContentStoreBanner() {
  const [issues, setIssues] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/admin/github-status?probe=0");
        if (!response.ok) return;
        const data = (await response.json()) as GitHubCmsDiagnostics;
        if (
          cancelled ||
          !data.configured ||
          !data.writesOnGitHub ||
          data.readyForCmsWrites
        ) {
          return;
        }
        setIssues(
          data.issues.length
            ? data.issues
            : ["GitHub is not ready for CMS writes."],
        );
      } catch {
        // Local disk writes stay available when the status check cannot run.
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!issues?.length) return null;

  return (
    <div
      role="status"
      className="mt-6 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-100/95"
    >
      <p className="font-semibold">GitHub is not ready for CMS writes.</p>
      <ul className="mt-2 list-disc space-y-1 pl-4">
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </div>
  );
}
