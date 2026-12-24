"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, Eye, PenLine } from "lucide-react";
import { ArticlePreviewPanel } from "@/components/admin/article-preview-panel";
import { useConfirm } from "@/components/admin/confirm-dialog";
import { ActionBar } from "@/components/admin/editor/action-bar";
import { BasicsSection } from "@/components/admin/editor/basics-section";
import { ClassificationSection } from "@/components/admin/editor/classification-section";
import { ContentSection } from "@/components/admin/editor/content-section";
import { CoverSeriesSection } from "@/components/admin/editor/cover-series-section";
import {
  Field,
  FIELD_CLASS,
  type FieldValue,
} from "@/components/admin/editor/fields";
import { PublishingSection } from "@/components/admin/editor/publishing-section";
import { readJson } from "@/components/admin/read-json";
import { useToast } from "@/components/admin/toast";
import { slugifyTitle } from "@/lib/post-validation";
import type { AdminPostPair, LocaleCode, PostFrontmatter } from "@/lib/types";

type EditorView = "edit" | "preview";

type LocaleFormState = {
  enabled: boolean;
  frontmatter: PostFrontmatter;
  content: string;
};

type Props = {
  mode: "create" | "edit";
  initialSlug?: string;
  initialPair?: AdminPostPair;
};

const LOCALES = ["en", "fr"] as const;

const LOCALE_NAMES: Record<LocaleCode, string> = {
  en: "English",
  fr: "French",
};

type ApiError = { field: string; message: string };

const SHARED_FIELDS = [
  "draft",
  "topic",
  "series",
  "seriesPart",
  "featured",
  "startHere",
] as const;

const DEFAULT_BODY = `Write your article in MDX.

<Callout variant="info">
  Use components from the cheat sheet below.
</Callout>
`;

function emptyFrontmatter(publishedAt: string): PostFrontmatter {
  return {
    title: "",
    excerpt: "",
    kind: "writing",
    publishedAt,
    draft: false,
    tags: [],
    relatedProjects: [],
  };
}

function editorialOf(frontmatter: PostFrontmatter) {
  return {
    topic: frontmatter.topic,
    series: frontmatter.series,
    seriesPart: frontmatter.seriesPart,
    featured: frontmatter.featured,
    startHere: frontmatter.startHere,
  };
}

function syncEditorial(
  locales: Record<LocaleCode, LocaleFormState>,
): Record<LocaleCode, LocaleFormState> {
  const source = locales.en.enabled
    ? locales.en
    : locales.fr.enabled
      ? locales.fr
      : null;
  if (!source) return locales;

  const editorial = editorialOf(source.frontmatter);
  const next = { ...locales };
  for (const locale of LOCALES) {
    if (!next[locale].enabled) continue;
    next[locale] = {
      ...next[locale],
      frontmatter: { ...next[locale].frontmatter, ...editorial },
    };
  }
  return next;
}

function buildLocales(
  mode: "create" | "edit",
  pair: AdminPostPair | undefined,
): Record<LocaleCode, LocaleFormState> {
  if (mode === "create" || !pair) {
    const publishedAt = new Date().toISOString().slice(0, 10);
    const frontmatter = emptyFrontmatter(publishedAt);
    return {
      en: { enabled: true, frontmatter, content: DEFAULT_BODY },
      fr: {
        enabled: false,
        frontmatter: { ...frontmatter },
        content: "",
      },
    };
  }

  const locales = {} as Record<LocaleCode, LocaleFormState>;
  for (const locale of LOCALES) {
    const existing = pair.locales[locale];
    locales[locale] = existing
      ? {
          enabled: true,
          frontmatter: existing.frontmatter,
          content: existing.content,
        }
      : {
          enabled: false,
          frontmatter: emptyFrontmatter(new Date().toISOString().slice(0, 10)),
          content: "",
        };
  }

  return syncEditorial(locales);
}

function isSharedField(
  field: keyof PostFrontmatter,
): field is (typeof SHARED_FIELDS)[number] {
  return (SHARED_FIELDS as readonly string[]).includes(field);
}

function useIsXl() {
  const [isXl, setIsXl] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1280px)");
    const update = () => setIsXl(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isXl;
}

export function ArticleEditor({ mode, initialSlug, initialPair }: Props) {
  const router = useRouter();
  const isXl = useIsXl();
  const [seed] = useState(() => {
    const nextLocales = buildLocales(mode, initialPair);
    const nextSlug = initialSlug ?? "";
    return {
      slug: nextSlug,
      locales: nextLocales,
      baseline: JSON.stringify({ slug: nextSlug, locales: nextLocales }),
    };
  });
  const [slug, setSlug] = useState(seed.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialSlug));
  const [activeLocale, setActiveLocale] = useState<LocaleCode>("en");
  const [locales, setLocales] = useState(seed.locales);
  const [baseline, setBaseline] = useState(seed.baseline);
  const [errors, setErrors] = useState<ApiError[]>([]);
  const confirm = useConfirm();
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [view, setView] = useState<EditorView>("edit");
  const saveRef = useRef<() => Promise<void>>(async () => {});

  const active = locales[activeLocale];
  const isDirty = JSON.stringify({ slug, locales }) !== baseline;

  const errorFor = (name: string) =>
    errors.find(
      (error) =>
        error.field === `${activeLocale}.${name}` || error.field === name,
    )?.message;
  const localeHasErrors = (locale: LocaleCode) =>
    errors.some((error) => error.field.startsWith(`${locale}.`));
  const generalErrors = errors.filter(
    (error) =>
      !error.field.includes(".") &&
      !["slug", "draft", "topic", "series", "seriesPart", "startHere"].includes(
        error.field,
      ),
  );

  function reportErrors(
    data: { errors?: ApiError[]; error?: string },
    fallback: string,
  ) {
    const next = data.errors ?? [
      { field: "_", message: data.error ?? fallback },
    ];
    setErrors(next);
    const firstLocale = LOCALES.find((locale) =>
      next.some((error) => error.field.startsWith(`${locale}.`)),
    );
    if (
      firstLocale &&
      !next.some((e) => e.field.startsWith(`${activeLocale}.`))
    ) {
      setActiveLocale(firstLocale);
    }
    toast(
      next.length === 1
        ? next[0].message
        : `${next.length} fields need attention.`,
      "error",
    );
  }

  function updateLocale(
    locale: LocaleCode,
    updater: (current: LocaleFormState) => LocaleFormState,
  ) {
    setLocales((current) => ({
      ...current,
      [locale]: updater(current[locale]),
    }));
  }

  function writeShared(patch: Partial<PostFrontmatter>) {
    setLocales((current) => {
      const next = { ...current };
      for (const locale of LOCALES) {
        if (!next[locale].enabled) continue;
        next[locale] = {
          ...next[locale],
          frontmatter: { ...next[locale].frontmatter, ...patch },
        };
      }
      return next;
    });
  }

  function clearError(field: string) {
    setErrors((current) =>
      current.filter(
        (error) =>
          error.field !== field && error.field !== `${activeLocale}.${field}`,
      ),
    );
  }

  function updateFrontmatter(field: keyof PostFrontmatter, value: FieldValue) {
    clearError(field);
    if (isSharedField(field)) {
      writeShared({ [field]: value });
      return;
    }

    updateLocale(activeLocale, (current) => ({
      ...current,
      frontmatter: { ...current.frontmatter, [field]: value },
    }));

    if (
      mode === "create" &&
      field === "title" &&
      typeof value === "string" &&
      !slugTouched
    ) {
      setSlug(slugifyTitle(value));
    }
  }

  async function setLocaleEnabled(locale: LocaleCode, enabled: boolean) {
    if (!enabled && locales[locale].enabled) {
      const existed = Boolean(initialPair?.locales[locale]);
      if (mode === "edit" && existed) {
        const confirmed = await confirm({
          title: `Turn off the ${LOCALE_NAMES[locale]} edition?`,
          body: "The translation is deleted when you save. Until then you can turn it back on.",
          confirmLabel: "Turn off",
          tone: "danger",
        });
        if (!confirmed) return;
      }
    }

    setLocales((current) => {
      const sibling = locale === "en" ? current.fr : current.en;
      const currentLocale = current[locale];
      if (!enabled) {
        return {
          ...current,
          [locale]: { ...currentLocale, enabled: false },
        };
      }

      const existed = Boolean(initialPair?.locales[locale]);
      const frontmatter = sibling.enabled
        ? {
            ...currentLocale.frontmatter,
            ...editorialOf(sibling.frontmatter),
            ...(existed ? {} : { draft: sibling.frontmatter.draft }),
          }
        : currentLocale.frontmatter;

      return {
        ...current,
        [locale]: {
          ...currentLocale,
          enabled: true,
          frontmatter,
          content:
            currentLocale.content ||
            (mode === "create" ? DEFAULT_BODY : currentLocale.content),
        },
      };
    });
  }

  const isDraft = LOCALES.filter((locale) => locales[locale].enabled).every(
    (locale) => locales[locale].frontmatter.draft,
  );

  async function handlePublishToggle() {
    if (mode !== "edit" || !initialSlug) return;

    const nextDraft = !isDraft;
    const label = nextDraft ? "unpublish" : "publish";
    const action = `${label[0].toUpperCase()}${label.slice(1)}`;
    const confirmed = await confirm({
      title: `${action} “${initialSlug}”?`,
      body: nextDraft
        ? "The article leaves the public site in every locale."
        : "The article goes live in every enabled locale.",
      confirmLabel: action,
      tone: nextDraft ? "danger" : "default",
    });
    if (!confirmed) return;

    setErrors([]);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/posts/${initialSlug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: nextDraft }),
      });

      const data = await readJson<{
        errors?: ApiError[];
        error?: string;
      }>(response);

      if (!response.ok) {
        reportErrors(data, `Failed to ${label}.`);
        return;
      }

      const nextLocales = withSharedDraft(locales, nextDraft);
      setLocales(nextLocales);
      setBaseline((current) => {
        const parsed = JSON.parse(current) as {
          slug: string;
          locales: Record<LocaleCode, LocaleFormState>;
        };
        return JSON.stringify({
          slug: parsed.slug,
          locales: withSharedDraft(parsed.locales, nextDraft),
        });
      });
      toast(nextDraft ? "Unpublished." : "Published.");
      router.refresh();
    } catch {
      reportErrors({}, `Network error while trying to ${label}.`);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSave() {
    if (isSaving) return;
    setErrors([]);
    setIsSaving(true);

    const payload = {
      slug,
      locales: {
        en: locales.en,
        fr: locales.fr,
      },
    };

    try {
      const url =
        mode === "create" ? "/api/admin/posts" : `/api/admin/posts/${slug}`;
      const method = mode === "create" ? "POST" : "PUT";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await readJson<{
        errors?: ApiError[];
        error?: string;
      }>(response);

      if (!response.ok) {
        reportErrors(data, "Save failed.");
        return;
      }

      if (mode === "create") {
        setBaseline(JSON.stringify({ slug, locales }));
        toast("Article created.");
        router.push(`/admin/posts/${slug}/edit`);
        router.refresh();
        return;
      }

      setBaseline(JSON.stringify({ slug, locales }));
      toast("Saved.");
      router.refresh();
    } catch {
      reportErrors({}, "Network error while saving.");
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    saveRef.current = handleSave;
  });

  async function handleDelete() {
    if (!initialSlug) return;
    const confirmed = await confirm({
      title: `Delete “${initialSlug}”?`,
      body: "This removes the article in every locale. It cannot be undone from the CMS.",
      confirmLabel: "Delete article",
      tone: "danger",
    });
    if (!confirmed) return;

    setErrors([]);
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/posts/${initialSlug}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await readJson<{
          errors?: ApiError[];
          error?: string;
        }>(response);
        reportErrors(data, "Delete failed.");
        return;
      }

      setBaseline(JSON.stringify({ slug, locales }));
      toast(`“${initialSlug}” deleted.`);
      router.push("/admin");
      router.refresh();
    } catch {
      reportErrors({}, "Network error while deleting.");
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    if (!isDirty) return;

    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void saveRef.current();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const previewSlug = slug || initialSlug || "preview-draft";
  const showPreview = view === "preview" || isXl;
  const localeLabel = LOCALE_NAMES[activeLocale];
  const sectionProps = {
    frontmatter: active.frontmatter,
    onChange: updateFrontmatter,
    errorFor,
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">
            {mode === "create" ? "New article" : "Editing"}
          </p>
          <h1 className="mt-2 truncate text-2xl font-semibold tracking-tight text-[var(--ink)]">
            {active.frontmatter.title ||
              locales.en.frontmatter.title ||
              locales.fr.frontmatter.title ||
              "Untitled article"}
          </h1>
          {mode === "edit" ? (
            <p className="mt-1 font-mono text-xs text-[var(--ink3)]">{slug}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Locale"
            className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1"
          >
            {LOCALES.map((locale) => (
              <button
                key={locale}
                type="button"
                role="tab"
                aria-selected={activeLocale === locale}
                tabIndex={activeLocale === locale ? 0 : -1}
                onClick={() => setActiveLocale(locale)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
                    return;
                  }
                  event.preventDefault();
                  const step = event.key === "ArrowRight" ? 1 : -1;
                  const index = LOCALES.indexOf(locale);
                  const next =
                    LOCALES[(index + step + LOCALES.length) % LOCALES.length];
                  setActiveLocale(next);
                  const tabs =
                    event.currentTarget.parentElement?.querySelectorAll<HTMLElement>(
                      '[role="tab"]',
                    );
                  tabs?.[LOCALES.indexOf(next)]?.focus();
                }}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold uppercase transition-colors ${
                  activeLocale === locale
                    ? "bg-[var(--brand)] text-white"
                    : "text-[var(--ink2)] hover:text-[var(--ink)]"
                }`}
              >
                {locale}
                {!locales[locale].enabled && (
                  <span className="text-[10px] font-normal normal-case opacity-70">
                    off
                  </span>
                )}
                {localeHasErrors(locale) && (
                  <>
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-red-400"
                      aria-hidden
                    />
                    <span className="sr-only">(has errors)</span>
                  </>
                )}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 xl:hidden">
            {(["edit", "preview"] as const).map((nextView) => (
              <button
                key={nextView}
                type="button"
                aria-pressed={view === nextView}
                onClick={() => setView(nextView)}
                disabled={nextView === "preview" && !active.enabled}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-colors disabled:opacity-40 ${
                  view === nextView
                    ? "bg-[var(--subtle)] text-[var(--ink)] ring-1 ring-[var(--line)]"
                    : "text-[var(--ink2)] hover:text-[var(--ink)]"
                }`}
              >
                {nextView === "edit" ? (
                  <PenLine className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden />
                )}
                {nextView}
              </button>
            ))}
          </div>
        </div>
      </div>

      {generalErrors.length > 0 && (
        <div
          role="alert"
          className="mt-6 flex gap-3 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <ul className="space-y-1">
            {generalErrors.map((error) => (
              <li key={`${error.field}-${error.message}`}>{error.message}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-8 xl:grid-cols-2">
        <div
          className={
            view === "edit" ? "space-y-6" : "hidden space-y-6 xl:block"
          }
        >
          {mode === "create" && (
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <Field
                label="Slug"
                error={errorFor("slug")}
                hint="URL path. Generated from the title until you edit it."
              >
                {(props) => (
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3 mt-0.75 -translate-y-1/2 font-mono text-sm text-[var(--ink3)]">
                      /articles/
                    </span>
                    <input
                      {...props}
                      value={slug}
                      onChange={(event) => {
                        setSlugTouched(true);
                        clearError("slug");
                        setSlug(event.target.value);
                      }}
                      className={`${FIELD_CLASS} pl-[5.75rem] font-mono`}
                      placeholder="my-article-slug"
                    />
                  </div>
                )}
              </Field>
            </div>
          )}

          {active.enabled ? (
            <>
              <BasicsSection {...sectionProps} localeLabel={localeLabel} />
              <ContentSection
                content={active.content}
                localeLabel={localeLabel}
                onChange={(content) =>
                  updateLocale(activeLocale, (current) => ({
                    ...current,
                    content,
                  }))
                }
              />
              <ClassificationSection {...sectionProps} />
              <CoverSeriesSection
                {...sectionProps}
                onSeriesChange={writeShared}
              />
            </>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--line2)] px-6 py-12 text-center">
              <p className="font-medium text-[var(--ink)]">
                The {localeLabel} edition is off
              </p>
              <p className="mt-1 text-sm text-[var(--ink3)]">
                Turn it on to write and preview this language.
              </p>
              <button
                type="button"
                onClick={() => void setLocaleEnabled(activeLocale, true)}
                className="btn-accent mt-5 h-9 rounded-lg px-4 text-sm"
              >
                Enable {localeLabel}
              </button>
            </div>
          )}

          <PublishingSection
            isDraft={isDraft}
            onDraftChange={(draft) => updateFrontmatter("draft", draft)}
            localeEnabled={active.enabled}
            onLocaleEnabledChange={(enabled) =>
              void setLocaleEnabled(activeLocale, enabled)
            }
            localeLabel={localeLabel}
            deletesOnDisable={
              mode === "edit" && Boolean(initialPair?.locales[activeLocale])
            }
          />
        </div>

        {showPreview && (
          <aside
            aria-label="Preview"
            className={view === "preview" ? "block" : "hidden xl:block"}
          >
            <div className="xl:sticky xl:top-8 xl:max-h-[calc(100vh-8rem)] xl:overflow-auto">
              {active.enabled ? (
                <ArticlePreviewPanel
                  slug={previewSlug}
                  locale={activeLocale}
                  frontmatter={active.frontmatter}
                  content={active.content}
                />
              ) : (
                <p className="text-sm text-[var(--ink3)]">
                  Enable {localeLabel} to preview this locale.
                </p>
              )}
            </div>
          </aside>
        )}
      </div>

      <ActionBar
        mode={mode}
        isDirty={isDirty}
        isSaving={isSaving}
        isDraft={isDraft}
        liveHref={
          mode === "edit" && initialSlug && !isDraft
            ? livePath(initialSlug, locales)
            : undefined
        }
        onSave={() => void handleSave()}
        onPublishToggle={() => void handlePublishToggle()}
        onDelete={() => void handleDelete()}
      />
    </div>
  );
}

function withSharedDraft(
  current: Record<LocaleCode, LocaleFormState>,
  draft: boolean,
): Record<LocaleCode, LocaleFormState> {
  const next = { ...current };
  for (const locale of LOCALES) {
    if (!next[locale].enabled) continue;
    next[locale] = {
      ...next[locale],
      frontmatter: { ...next[locale].frontmatter, draft },
    };
  }
  return next;
}

function livePath(
  slug: string,
  locales: Record<LocaleCode, LocaleFormState>,
): string {
  if (locales.en.enabled) return `/articles/${slug}`;
  return `/fr/articles/${slug}`;
}
