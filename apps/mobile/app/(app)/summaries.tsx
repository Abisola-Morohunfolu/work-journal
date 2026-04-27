import { useLocalSearchParams } from "expo-router";

import {
  ActionButton,
  ActionLinkButton,
  ActionRow,
  BodyText,
  ScreenShell,
  SectionHeader,
  SummaryTypeTabs,
  SurfaceCard
} from "../../src/components/shell";
import { summaryByType, type SummaryType } from "../../src/fixtures/journal";
import {
  resolveSummaryRouteType,
  todayRouteHref
} from "../../src/navigation/core-routes";

export default function SummariesRoute() {
  const { type } = useLocalSearchParams<{ type?: string | string[] }>();
  const summaryType: SummaryType = resolveSummaryRouteType(type);
  const summary = summaryByType[summaryType];

  return (
    <ScreenShell
      eyebrow="Summaries"
      title={summary.title}
      subtitle={summary.subtitle}
      actions={
        <ActionRow>
          <ActionLinkButton href={todayRouteHref} label="Back to Today" variant="ghost" />
          <ActionButton label="Copy output" variant="primary" />
        </ActionRow>
      }
    >
      <SummaryTypeTabs activeType={summaryType} />

      <SectionHeader
        eyebrow="Output"
        title="Grounded text, ready to shape"
        body="The generated output stays tied to the same clusters the user already reviewed in Today and Cluster Detail."
      />

      <SurfaceCard title={summary.cardTitle} meta={summary.cardMeta} tone="accent">
        {summary.paragraphs.map((paragraph) => (
          <BodyText key={paragraph}>{paragraph}</BodyText>
        ))}
      </SurfaceCard>

      <SurfaceCard title="Included evidence" meta={`${summary.evidence.length} supporting items`} tone="muted">
        {summary.evidence.map((item) => (
          <BodyText key={item}>{`\u2022 ${item}`}</BodyText>
        ))}
      </SurfaceCard>
    </ScreenShell>
  );
}
