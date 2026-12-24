import { useMemo } from "react";
import { RELATED_PROJECTS, TOPIC_LABELS } from "@/lib/admin-constants";
import { TOPIC_IDS } from "@/lib/journal";
import type { TopicId } from "@/lib/types";
import {
  Field,
  FIELD_CLASS,
  optionalNumber,
  Section,
  splitList,
  Toggle,
  type SectionProps,
} from "./fields";

export function ClassificationSection({
  frontmatter,
  onChange,
  errorFor,
}: SectionProps) {
  const tagsValue = useMemo(
    () => frontmatter.tags?.join(", ") ?? "",
    [frontmatter.tags],
  );
  const projectsValue = useMemo(
    () => frontmatter.relatedProjects?.join(", ") ?? "",
    [frontmatter.relatedProjects],
  );

  return (
    <Section
      id="classification"
      title="Classification"
      description="Where the article shows up on the site. Topic and placement apply to every locale."
    >
      <Field label="Topic" error={errorFor("topic")}>
        {(props) => (
          <select
            {...props}
            value={frontmatter.topic ?? ""}
            onChange={(event) =>
              onChange(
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
        )}
      </Field>

      <Field
        label="Start-here order"
        error={errorFor("startHere")}
        hint="Position in the homepage reading path. Leave empty to skip."
      >
        {(props) => (
          <input
            {...props}
            type="number"
            min={1}
            step={1}
            value={frontmatter.startHere ?? ""}
            onChange={(event) =>
              onChange("startHere", optionalNumber(event.target.value))
            }
            className={FIELD_CLASS}
          />
        )}
      </Field>

      <Field label="Tags" hint="Comma-separated." wide>
        {(props) => (
          <input
            {...props}
            value={tagsValue}
            onChange={(event) => onChange("tags", splitList(event.target.value))}
            className={FIELD_CLASS}
            placeholder="payments, fintech, africa"
          />
        )}
      </Field>

      <Field label="Related projects" hint="Comma-separated portfolio slugs." wide>
        {(props) => (
          <>
            <input
              {...props}
              value={projectsValue}
              onChange={(event) =>
                onChange("relatedProjects", splitList(event.target.value))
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
          </>
        )}
      </Field>

      <Toggle
        checked={Boolean(frontmatter.featured)}
        onChange={(checked) => onChange("featured", checked ? true : undefined)}
        label="Featured on the homepage"
        description="Shown as the large lead story."
        wide
      />
    </Section>
  );
}
