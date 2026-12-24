"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, LockKeyhole } from "lucide-react";
import { readJson } from "./read-json";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const configError = searchParams.get("error") === "not-configured";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const data = await readJson<{ error?: string }>(response);
        setError(data.error ?? "Login failed.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_0%,color-mix(in_srgb,var(--brand)_18%,transparent),transparent_70%)]"
      />
      <div className="relative w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <Image
            src="/profile.png"
            alt=""
            width={56}
            height={56}
            className="h-14 w-14 rounded-2xl object-cover ring-1 ring-[var(--line)]"
          />
          <p className="eyebrow mt-5">SAIFCORE CMS</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">
            Sign in to the admin
          </h1>
          <p className="mt-2 text-sm text-[var(--ink2)]">
            Manage MDX articles, drafts, and bilingual content.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-lg)]">
          {configError && (
            <p className="mb-5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-sm text-amber-100/95">
              Set <code className="font-mono">ADMIN_PASSWORD</code> in{" "}
              <code className="font-mono">.env.local</code> and restart the dev
              server.
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-sm font-medium text-[var(--ink2)]">
                Password
              </span>
              <span className="relative mt-1.5 block">
                <LockKeyhole
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink3)]"
                  aria-hidden
                />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pr-3 pl-9 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--brand)] focus:ring-4 focus:ring-[var(--ring)]/30"
                  autoComplete="current-password"
                  autoFocus
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  required
                />
              </span>
            </label>

            {error && (
              <p id="login-error" className="text-sm text-red-400" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || configError}
              className="btn-accent h-11 w-full rounded-xl text-sm disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : null}
              {isLoading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <Link
          href="/"
          className="mt-6 block text-center text-sm text-[var(--ink3)] transition-colors hover:text-[var(--ink)]"
        >
          ← Back to the blog
        </Link>
      </div>
    </div>
  );
}
