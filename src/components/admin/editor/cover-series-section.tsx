import { useMemo } from "react";
import { SERIES_LABELS } from "@/lib/admin-constants";
import { SERIES_CATALOG } from "@/lib/journal";
import type { PostFrontmatter } from "@/lib/types";
import {
  Field,
  FIELD_CLASS,
  optionalNumber,
  Section,
  type SectionProps,
} from "./fields";

export function CoverSeriesSection({
  frontmatter,
  onChange,
  onSeriesChange,
  errorFor,
}: SectionProps & {
  onSeriesChange: (patch: Partial<PostFrontmatter>) => void;
}) {
  const cover = frontmatter.cover ?? "";
  const seriesChoices = useMemo(() => {
    const slugs = SERIES_CATALOG.map((series) => series.slug);
    const current = frontmatter.series;
    if (current && !slugs.includes(current)) slugs.unshift(current);
    return slugs;
  }, [frontmatter.series]);

  return (
    <Section
      id="cover-series"
      title="Cover and series"
      description="Artwork and numbered series placement."
    >
      <Field label="Series" error={errorFor("series")}>
        {(props) => (
          <select
            {...props}
            value={frontmatter.series ?? ""}
            onChange={(event) => {
              const series = event.target.value || undefined;
              onSeriesChange(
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
        )}
      </Field>

      <Field
        label="Series part"
        error={errorFor("seriesPart")}
        hint={frontmatter.series ? undefined : "Pick a series first."}
      >
        {(props) => (
          <input
            {...props}
            type="number"
            min={1}
            step={1}
            value={frontmatter.seriesPart ?? ""}
            onChange={(event) =>
              onChange("seriesPart", optionalNumber(event.target.value))
            }
            disabled={!frontmatter.series}
            className={FIELD_CLASS}
          />
        )}
      </Field>

      <Field
        label="Cover path"
        error={errorFor("cover")}
        hint={<>Optional. Leave empty to use /images/articles/{"{slug}"}.svg</>}
        wide
      >
        {(props) => (
          <div className="flex items-start gap-3">
            <input
              {...props}
              value={cover}
              onChange={(event) =>
                onChange("cover", event.target.value || undefined)
              }
              className={`${FIELD_CLASS} font-mono`}
              placeholder="/images/articles/custom.svg"
            />
            {cover.startsWith("/") && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt=""
                className="mt-1.5 h-[42px] w-20 shrink-0 rounded-lg border border-[var(--line)] object-cover"
              />
            )}
          </div>
        )}
      </Field>
    </Section>
  );
}
