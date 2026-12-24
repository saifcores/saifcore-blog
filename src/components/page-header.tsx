import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type Crumb = { href: string; label: string };

type Props = {
  title: string;
  eyebrow?: string;
  dek?: string;
  meta?: React.ReactNode;
  crumbs?: Crumb[];
  children?: React.ReactNode;
};

export function PageHeader({
  title,
  eyebrow,
  dek,
  meta,
  crumbs,
  children,
}: Props) {
  const t = useTranslations("common");

  return (
    <header className="relative overflow-hidden border-b border-[var(--line)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_80%_at_0%_0%,color-mix(in_srgb,var(--brand)_10%,transparent),transparent_70%)]"
      />
      <div className="page-container relative py-12 sm:py-16">
        {crumbs && crumbs.length > 0 ? (
          <nav aria-label={t("breadcrumb")} className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--ink3)]">
              {crumbs.map((crumb) => (
                <li key={crumb.href} className="flex items-center gap-1.5">
                  <Link
                    href={crumb.href}
                    className="transition-colors hover:text-[var(--ink)]"
                  >
                    {crumb.label}
                  </Link>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                </li>
              ))}
              <li aria-current="page" className="text-[var(--ink2)]">
                {title}
              </li>
            </ol>
          </nav>
        ) : null}
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1 className={`display max-w-4xl text-[var(--ink)] ${eyebrow ? "mt-4" : ""}`}>
          {title}
        </h1>
        {dek ? (
          <p className="dek mt-5 max-w-2xl text-[var(--ink2)]">{dek}</p>
        ) : null}
        {meta ? <div className="meta mt-5">{meta}</div> : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}
