"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArticlePreviewPanel } from "@/components/admin/article-preview-panel";
import {
  ARTICLE_KINDS,
  KIND_LABELS,
  MDX_COMPONENTS_HELP,
  RELATED_PROJECTS,
  SERIES_LABELS,
  TOPIC_LABELS,
} from "@/lib/admin-constants";
import { SERIES_CATALOG, TOPIC_IDS } from "@/lib/journal";
import { slugifyTitle } from "@/lib/post-validation";
import type {
  AdminPostPair,
  ArticleKind,
  LocaleCode,
  PostFrontmatter,
  TopicId,
} from "@/lib/types";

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

type FieldValue = PostFrontmatter[keyof PostFrontmatter];

const LOCALES = ["en", "fr"] as const;

const SHARED_FIELDS = [
  "draft",
  "topic",
  "series",
  "seriesPart",
  "featured",
  "startHere",
] as const;

const FIELD_CLASS =
  "mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2.5 text-sm";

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
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [view, setView] = useState<EditorView>("edit");
  const saveRef = useRef<() => Promise<void>>(async () => {});

  const active = locales[activeLocale];
  const isDirty = JSON.stringify({ slug, locales }) !== baseline;

  function updateLocale(
    locale: LocaleCode,
    updater: (current: LocaleFormState) => LocaleFormState,
  ) {
    setNotice("");
    setLocales((current) => ({
      ...current,
      [locale]: updater(current[locale]),
    }));
  }

  function writeShared(patch: Partial<PostFrontmatter>) {
    setNotice("");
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

  function updateFrontmatter(field: keyof PostFrontmatter, value: FieldValue) {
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

  function setLocaleEnabled(locale: LocaleCode, enabled: boolean) {
    setNotice("");
    if (!enabled && locales[locale].enabled) {
      const existed = Boolean(initialPair?.locales[locale]);
      if (mode === "edit" && existed) {
        const confirmed = window.confirm(
          `Disabling ${locale.toUpperCase()} will delete that translation when you save.`,
        );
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
    if (
      !window.confirm(
        `${label[0].toUpperCase()}${label.slice(1)} "${initialSlug}" in all locales?`,
      )
    ) {
      return;
    }

    setErrors([]);
    setNotice("");
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/posts/${initialSlug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: nextDraft }),
      });

      const data = (await response.json()) as {
        errors?: { field: string; message: string }[];
        error?: string;
      };

      if (!response.ok) {
        setErrors(formatErrors(data, `Failed to ${label}.`));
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
      setNotice(nextDraft ? "Unpublished" : "Published");
      router.refresh();
    } catch {
      setErrors([`Network error while trying to ${label}.`]);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSave() {
    if (isSaving) return;
    setErrors([]);
    setNotice("");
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

      const data = (await response.json()) as {
        errors?: { field: string; message: string }[];
        error?: string;
      };

      if (!response.ok) {
        setErrors(formatErrors(data, "Save failed."));
        return;
      }

      if (mode === "create") {
        router.push(`/admin/posts/${slug}/edit`);
        router.refresh();
        return;
      }

      setBaseline(JSON.stringify({ slug, locales }));
      setNotice("Saved");
      router.refresh();
    } catch {
      setErrors(["Network error while saving."]);
    } finally {
      setIsSaving(false);
    }
  }

  useEffect(() => {
    saveRef.current = handleSave;
  });

  async function handleDelete() {
    if (!initialSlug) return;
    if (!window.confirm(`Delete "${initialSlug}" in all locales?`)) return;

    setErrors([]);
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/posts/${initialSlug}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = (await response.json()) as {
          errors?: { field: string; message: string }[];
          error?: string;
        };
        setErrors(formatErrors(data, "Delete failed."));
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrors(["Network error while deleting."]);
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

  const tagsValue = useMemo(
    () => active.frontmatter.tags?.join(", ") ?? "",
    [active.frontmatter.tags],
  );

  const projectsValue = useMemo(
    () => active.frontmatter.relatedProjects?.join(", ") ?? "",
    [active.frontmatter.relatedProjects],
  );

  const seriesChoices = useMemo(() => {
    const slugs = SERIES_CATALOG.map((series) => series.slug);
    const current = active.frontmatter.series;
    if (current && !slugs.includes(current)) slugs.unshift(current);
    return slugs;
  }, [active.frontmatter.series]);

  const previewSlug = slug || initialSlug || "preview-draft";
  const showPreview = view === "preview" || isXl;
  const cover = active.frontmatter.cover ?? "";

  return (
    <div className="grid gap-8 xl:grid-cols-2">
      <div
        className={view === "edit" ? "space-y-6" : "hidden space-y-6 xl:block"}
      >
        {mode === "create" && (
          <label className="block">
            <span className="text-sm font-medium text-[var(--text-secondary)]">
              Slug
            </span>
            <input
              value={slug}
              onChange={(event) => {
                setSlugTouched(true);
                setNotice("");
                setSlug(event.target.value);
              }}
              className={`${FIELD_CLASS} font-mono`}
              placeholder="my-article-slug"
            />
          </label>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {LOCALES.map((locale) => (
            <button
              key={locale}
              type="button"
              onClick={() => setActiveLocale(locale)}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold uppercase transition ${
                activeLocale === locale
                  ? "bg-[var(--accent-blue)] text-white"
                  : "border border-[var(--border-subtle)] text-[var(--text-secondary)]"
              }`}
            >
              {locale}
              {!locales[locale].enabled && (
                <span className="ml-1 opacity-60">off</span>
              )}
            </button>
          ))}

          <div className="ml-auto flex rounded-lg border border-[var(--border-subtle)] p-0.5 xl:hidden">
            {(["edit", "preview"] as const).map((nextView) => (
              <button
                key={nextView}
                type="button"
                onClick={() => setView(nextView)}
                disabled={nextView === "preview" && !active.enabled}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold capitalize transition disabled:opacity-40 ${
                  view === nextView
                    ? "bg-[var(--accent-blue)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {nextView}
              </button>
            ))}
          </div>
        </div>

        {active.enabled ? (
          <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Title
                </span>
                <input
                  value={active.frontmatter.title}
                  onChange={(event) =>
                    updateFrontmatter("title", event.target.value)
                  }
                  className={FIELD_CLASS}
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Excerpt
                </span>
                <textarea
                  value={active.frontmatter.excerpt}
                  onChange={(event) =>
                    updateFrontmatter("excerpt", event.target.value)
                  }
                  rows={2}
                  className={FIELD_CLASS}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Kind
                </span>
                <select
                  value={active.frontmatter.kind}
                  onChange={(event) =>
                    updateFrontmatter("kind", event.target.value as ArticleKind)
                  }
                  className={FIELD_CLASS}
                >
                  {ARTICLE_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {KIND_LABELS.en[kind]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Published date
                </span>
                <input
                  type="date"
                  value={active.frontmatter.publishedAt}
                  onChange={(event) =>
                    updateFrontmatter("publishedAt", event.target.value)
                  }
                  className={FIELD_CLASS}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Topic
                </span>
                <select
                  value={active.frontmatter.topic ?? ""}
                  onChange={(event) =>
                    updateFrontmatter(
                      "topic",
                      event.target.value
                        ? (event.target.value as TopicId)
                        : undefined,
                    )
                  }
                  className={FIELD_CLASS}
                >
                  <option value="">No topic</option>
                  {TOPIC_IDS.map((topic) => (
                    <option key={topic} value={topic}>
                      {TOPIC_LABELS[topic]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Series
                </span>
                <select
                  value={active.frontmatter.series ?? ""}
                  onChange={(event) => {
                    const series = event.target.value || undefined;
                    writeShared(
                      series
                        ? { series }
                        : { series: undefined, seriesPart: undefined },
                    );
                  }}
                  className={FIELD_CLASS}
                >
                  <option value="">None</option>
                  {seriesChoices.map((series) => (
                    <option key={series} value={series}>
                      {SERIES_LABELS[series] ?? series}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Series part
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={active.frontmatter.seriesPart ?? ""}
                  onChange={(event) =>
                    updateFrontmatter(
                      "seriesPart",
                      optionalNumber(event.target.value),
                    )
                  }
                  disabled={!active.frontmatter.series}
                  className={`${FIELD_CLASS} disabled:opacity-40`}
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Start-here order
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={active.frontmatter.startHere ?? ""}
                  onChange={(event) =>
                    updateFrontmatter(
                      "startHere",
                      optionalNumber(event.target.value),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Tags (comma-separated)
                </span>
                <input
                  value={tagsValue}
                  onChange={(event) =>
                    updateFrontmatter(
                      "tags",
                      event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    )
                  }
                  className={FIELD_CLASS}
                  placeholder="payments, fintech, africa"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Related projects
                </span>
                <input
                  value={projectsValue}
                  onChange={(event) =>
                    updateFrontmatter(
                      "relatedProjects",
                      event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    )
                  }
                  list="related-projects"
                  className={FIELD_CLASS}
                  placeholder="pan-african-payment-sdk"
                />
                <datalist id="related-projects">
                  {RELATED_PROJECTS.map((project) => (
                    <option key={project} value={project} />
                  ))}
                </datalist>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  Cover path (optional)
                </span>
                <input
                  value={cover}
                  onChange={(event) =>
                    updateFrontmatter("cover", event.target.value || undefined)
                  }
                  className={`${FIELD_CLASS} font-mono`}
                  placeholder="/images/articles/custom.svg"
                />
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Leave empty to use /images/articles/{"{slug}"}.svg
                </p>
                {cover.startsWith("/") && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cover}
                    alt=""
                    className="mt-3 h-16 w-28 rounded-lg border border-[var(--border-subtle)] object-cover"
                  />
                )}
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(active.frontmatter.featured)}
                  onChange={(event) =>
                    updateFrontmatter(
                      "featured",
                      event.target.checked ? true : undefined,
                    )
                  }
                />
                <span className="text-sm text-[var(--text-secondary)]">
                  Featured on the homepage
                </span>
              </label>

              <label className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={isDraft}
                  onChange={(event) =>
                    updateFrontmatter("draft", event.target.checked)
                  }
                />
                <span className="text-sm text-[var(--text-secondary)]">
                  Save as draft (all locales — hidden from site, RSS, and
                  sitemap)
                </span>
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                MDX body ({activeLocale.toUpperCase()})
              </span>
              <textarea
                value={active.content}
                onChange={(event) =>
                  updateLocale(activeLocale, (current) => ({
                    ...current,
                    content: event.target.value,
                  }))
                }
                rows={22}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-code)] px-3 py-3 font-mono text-sm leading-relaxed text-[var(--text-primary)]"
                spellCheck={false}
              />
            </label>
          </div>
        ) : (
          <p className="text-sm text-[var(--text-muted)]">
            Enable {activeLocale.toUpperCase()} to edit content for this locale.
          </p>
        )}

        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={active.enabled}
            onChange={(event) =>
              setLocaleEnabled(activeLocale, event.target.checked)
            }
          />
          Enable {activeLocale.toUpperCase()}
          {mode === "edit" && initialPair?.locales[activeLocale]
            ? " — turning this off deletes the translation on save"
            : ""}
        </label>

        <details className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-[var(--text-primary)]">
            MDX cheat sheet
          </summary>
          <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-[var(--text-muted)]">
            {MDX_COMPONENTS_HELP}
          </pre>
        </details>

        {errors.length > 0 && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <ul className="list-disc space-y-1 pl-4">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving}
            className="btn-primary rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            {isSaving ? "Saving…" : "Save article"}
          </button>
          {notice && (
            <p
              className="text-sm font-medium text-emerald-300/95"
              role="status"
            >
              {notice}
            </p>
          )}
          {mode === "edit" && (
            <button
              type="button"
              onClick={() => void handlePublishToggle()}
              disabled={isSaving}
              className="rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-elevated)] disabled:opacity-50"
            >
              {isDraft ? "Publish" : "Unpublish"}
            </button>
          )}
          {mode === "edit" && initialSlug && !isDraft && (
            <a
              href={livePath(initialSlug, locales)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-secondary)]"
            >
              View live ↗
            </a>
          )}
          {mode === "edit" && (
            <button
              type="button"
              onClick={() => void handleDelete()}
              disabled={isSaving}
              className="ml-auto rounded-xl border border-red-500/35 px-5 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {showPreview && (
        <aside className={view === "preview" ? "block" : "hidden xl:block"}>
          <div className="xl:sticky xl:top-8 xl:max-h-[calc(100vh-4rem)] xl:overflow-auto">
            {active.enabled ? (
              <ArticlePreviewPanel
                slug={previewSlug}
                locale={activeLocale}
                frontmatter={active.frontmatter}
                content={active.content}
              />
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Enable {activeLocale.toUpperCase()} to preview this locale.
              </p>
            )}
          </div>
        </aside>
      )}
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

function optionalNumber(raw: string): number | undefined {
  if (!raw.trim()) return undefined;
  return Number(raw);
}

function livePath(
  slug: string,
  locales: Record<LocaleCode, LocaleFormState>,
): string {
  if (locales.en.enabled) return `/articles/${slug}`;
  return `/fr/articles/${slug}`;
}

function formatErrors(
  data: {
    errors?: { field: string; message: string }[];
    error?: string;
  },
  fallback: string,
): string[] {
  return (
    data.errors?.map((item) =>
      item.field === "_" ? item.message : `${item.field}: ${item.message}`,
    ) ?? [data.error ?? fallback]
  );
}
