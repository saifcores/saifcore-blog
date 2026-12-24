"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, FileText, LogOut, SquarePen } from "lucide-react";
import { ConfirmProvider } from "./confirm-dialog";
import { ToastProvider } from "./toast";

type Props = {
  children: React.ReactNode;
};

export function AdminShell({ children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const isNew = pathname === "/admin/posts/new";
  const isArticles = pathname === "/admin" || pathname.endsWith("/edit");

  const nav = [
    { href: "/admin", label: "Articles", active: isArticles, icon: FileText },
    {
      href: "/admin/posts/new",
      label: "New article",
      active: isNew,
      icon: SquarePen,
    },
  ];

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
    router.refresh();
  }

  if (isLogin) {
    return <>{children}</>;
  }

  const brand = (
    <Link
      href="/admin"
      className="flex items-center gap-2.5 text-[var(--ink)]"
    >
      <Image
        src="/profile.png"
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 rounded-lg object-cover"
      />
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight">
          SAIFCORE
        </span>
        <span className="block font-mono text-[10px] tracking-[0.14em] text-[var(--ink3)] uppercase">
          CMS
        </span>
      </span>
    </Link>
  );

  const secondaryClass =
    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--ink2)] transition-colors hover:bg-[var(--subtle)] hover:text-[var(--ink)]";

  return (
    <ToastProvider>
      <ConfirmProvider>
        <div className="min-h-screen lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-screen flex-col border-r border-[var(--line)] bg-[var(--surface)] p-4 lg:flex">
            <div className="px-2 py-2">{brand}</div>
            <nav aria-label="Admin" className="mt-8 flex flex-col gap-1">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-[var(--subtle)] text-[var(--ink)] ring-1 ring-[var(--line)]"
                      : "text-[var(--ink2)] hover:bg-[var(--subtle)] hover:text-[var(--ink)]"
                  }`}
                >
                  <item.icon
                    className={`h-4 w-4 ${item.active ? "text-[var(--acc)]" : ""}`}
                    aria-hidden
                  />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-1 border-t border-[var(--line)] pt-4">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryClass}
              >
                <ExternalLink className="h-4 w-4" aria-hidden />
                View site
              </a>
              <button
                type="button"
                onClick={handleLogout}
                className={secondaryClass}
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Log out
              </button>
              <p className="mt-3 px-3 font-mono text-[10px] text-[var(--ink3)]">
                ⌘S save · Esc close dialogs
              </p>
            </div>
          </aside>

          <div className="min-w-0">
            <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--surface)]/85 backdrop-blur lg:hidden">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                {brand}
                <div className="flex items-center gap-1">
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="View site"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink2)] hover:bg-[var(--subtle)]"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                  </a>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Log out"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink2)] hover:bg-[var(--subtle)]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
              <nav
                aria-label="Admin"
                className="flex gap-1 overflow-x-auto px-4 pb-2"
              >
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.active ? "page" : undefined}
                    className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm ${
                      item.active
                        ? "bg-[var(--subtle)] font-medium text-[var(--ink)] ring-1 ring-[var(--line)]"
                        : "text-[var(--ink2)]"
                    }`}
                  >
                    <item.icon className="h-3.5 w-3.5" aria-hidden />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </header>
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
              {children}
            </main>
          </div>
        </div>
      </ConfirmProvider>
    </ToastProvider>
  );
}
