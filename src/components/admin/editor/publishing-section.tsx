import { Section, Toggle } from "./fields";

export function PublishingSection({
  isDraft,
  onDraftChange,
  localeEnabled,
  onLocaleEnabledChange,
  localeLabel,
  deletesOnDisable,
}: {
  isDraft: boolean;
  onDraftChange: (draft: boolean) => void;
  localeEnabled: boolean;
  onLocaleEnabledChange: (enabled: boolean) => void;
  localeLabel: string;
  deletesOnDisable: boolean;
}) {
  return (
    <Section
      id="publishing"
      title="Publishing"
      description="Visibility and which language editions exist."
    >
      <Toggle
        checked={isDraft}
        onChange={onDraftChange}
        label="Draft"
        description="Hidden from the site, RSS, and sitemap in every locale."
      />
      <Toggle
        checked={localeEnabled}
        onChange={onLocaleEnabledChange}
        label={`${localeLabel} edition`}
        description={
          deletesOnDisable
            ? "Turning this off deletes the translation on save."
            : "Turn on to write this language edition."
        }
      />
    </Section>
  );
}
