import { View } from "react-native";

import {
  ActionButton,
  ActionLinkButton,
  ActionRow,
  BodyText,
  Chip,
  MetaText,
  ScreenShell,
  SectionHeader,
  SurfaceCard
} from "../../src/components/shell";
import { workdaySnapshot } from "../../src/fixtures/journal";
import { toViewStyle } from "../../src/lib/native-styles";
import {
  createClusterDetailRoute,
  createSummariesRoute
} from "../../src/navigation/core-routes";

export default function TodayRoute() {
  return (
    <ScreenShell
      eyebrow="Today"
      title="Monday, April 22"
      subtitle="Auto-grouped work clusters from Jira, git, and manual notes. Edit the story, not the raw feed."
      actions={
        <ActionRow>
          <ActionButton label="Add note" variant="primary" />
          <ActionButton label="Add work block" />
          <ActionLinkButton href={createSummariesRoute("daily")} label="Open summaries" />
        </ActionRow>
      }
    >
      <SectionHeader
        eyebrow="Work clusters"
        title="Your day, already grouped"
        body="Clusters combine evidence from tickets, commits, reviews, and manual notes so the user only corrects meaning."
      />

      {workdaySnapshot.clusters.map((cluster) => (
        <SurfaceCard
          key={cluster.id}
          title={cluster.title}
          meta={`${cluster.timeRange} • ${cluster.confidenceLabel} confidence`}
        >
          <BodyText>{cluster.summary}</BodyText>

          <View style={toViewStyle({ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 8 })}>
            {cluster.tags.map((tag) => (
              <Chip key={tag.label} label={tag.label} tone={tag.tone} />
            ))}
          </View>

          <MetaText>{cluster.supportingEvidence}</MetaText>

          <ActionRow>
            <ActionLinkButton
              href={createClusterDetailRoute(cluster.id)}
              label="Open cluster"
              variant="primary"
            />
            <ActionLinkButton
              href={createSummariesRoute("standup")}
              label="Standup draft"
              variant="ghost"
            />
          </ActionRow>
        </SurfaceCard>
      ))}
    </ScreenShell>
  );
}
