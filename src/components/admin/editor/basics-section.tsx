import { ARTICLE_KINDS, KIND_LABELS } from "@/lib/admin-constants";
import type { ArticleKind } from "@/lib/types";
import { Field, FIELD_CLASS, Section, type SectionProps } from "./fields";

const EXCERPT_TARGET = 160;

export function BasicsSection({
  frontmatter,
  onChange,
  errorFor,
  localeLabel,
}: SectionProps & { localeLabel: string }) {
  const excerptLength = frontmatter.excerpt.length;

  return (
    <Section
      id="basics"
      title="Basics"
      description={`Title, summary, and date for the ${localeLabel} edition.`}
    >
      <Field label="Title" error={errorFor("title")} wide>
        {(props) => (
          <input
            {...props}
            value={frontmatter.title}
            onChange={(event) => onChange("title", event.target.value)}
            className={`${FIELD_CLASS} text-base font-medium`}
            placeholder="When SUCCESS is not settled"
          />
        )}
      </Field>

      <Field
        label="Excerpt"
        error={errorFor("excerpt")}
        hint="Shown on cards, in search results, and as the meta description."
        wide
        aside={
          <span
            className={`font-mono text-[11px] ${
              excerptLength > EXCERPT_TARGET
                ? "text-amber-400"
                : "text-[var(--ink3)]"
            }`}
          >
            {excerptLength}/{EXCERPT_TARGET}
          </span>
        }
      >
        {(props) => (
          <textarea
            {...props}
            value={frontmatter.excerpt}
            onChange={(event) => onChange("excerpt", event.target.value)}
            rows={3}
            className={FIELD_CLASS}
          />
        )}
      </Field>

      <Field label="Kind" error={errorFor("kind")}>
        {(props) => (
          <select
            {...props}
            value={frontmatter.kind}
            onChange={(event) =>
              onChange("kind", event.target.value as ArticleKind)
            }
            className={FIELD_CLASS}
          >
            {ARTICLE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {KIND_LABELS.en[kind]}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Published date" error={errorFor("publishedAt")}>
        {(props) => (
          <input
            {...props}
            type="date"
            value={frontmatter.publishedAt}
            onChange={(event) => onChange("publishedAt", event.target.value)}
            className={FIELD_CLASS}
          />
        )}
      </Field>
    </Section>
  );
}
