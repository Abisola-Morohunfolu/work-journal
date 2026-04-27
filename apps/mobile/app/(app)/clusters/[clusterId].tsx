import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import {
  ActionLinkButton,
  ActionRow,
  BodyText,
  ListRow,
  MetaText,
  ScreenShell,
  SectionHeader,
  SurfaceCard
} from "../../../src/components/shell";
import { clusterById } from "../../../src/fixtures/journal";
import { toViewStyle } from "../../../src/lib/native-styles";
import {
  createSummariesRoute,
  todayRouteHref
} from "../../../src/navigation/core-routes";

export default function ClusterDetailRoute() {
  const { clusterId } = useLocalSearchParams<{ clusterId?: string }>();
  const cluster = clusterId ? clusterById[clusterId] : undefined;

  if (!cluster) {
    return (
      <ScreenShell
        eyebrow="Cluster detail"
        title="Cluster not found"
        subtitle="This placeholder route is wired, but the requested cluster ID does not exist in the shell fixture data."
        actions={
          <ActionRow>
            <ActionLinkButton href={todayRouteHref} label="Back to Today" variant="primary" />
          </ActionRow>
        }
      >
        <SurfaceCard title="Unknown cluster" meta="Fixture lookup failed">
          <BodyText>Requested ID: {clusterId ?? "missing"}</BodyText>
        </SurfaceCard>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell
      eyebrow="Cluster detail"
      title={cluster.title}
      subtitle={cluster.summary}
      actions={
        <ActionRow>
          <ActionLinkButton href={todayRouteHref} label="Back to Today" variant="ghost" />
          <ActionLinkButton
            href={createSummariesRoute("weekly")}
            label="Open summaries"
            variant="primary"
          />
        </ActionRow>
      }
    >
      <SurfaceCard title="Cluster summary" meta={`${cluster.timeRange} • ${cluster.confidenceLabel} confidence`} tone="accent">
        <BodyText>{cluster.detailNarrative}</BodyText>
        <MetaText>{cluster.supportingEvidence}</MetaText>
      </SurfaceCard>

      <SectionHeader
        eyebrow="Evidence"
        title="Grounding data"
        body="Each line here is the kind of evidence the user can inspect, remove, or keep when shaping the final journal entry."
      />

      <SurfaceCard title="Source events" meta={`${cluster.evidence.length} linked items`}>
        <View style={toViewStyle({ display: "flex" })}>
          {cluster.evidence.map((item) => (
            <ListRow
              key={item.id}
              title={item.title}
              meta={item.meta}
              body={item.detail}
            />
          ))}
        </View>
      </SurfaceCard>

      <SurfaceCard title="Why these items were grouped" meta="Deterministic v1 clustering hints" tone="muted">
        {cluster.groupingReasons.map((reason) => (
          <BodyText key={reason}>{`\u2022 ${reason}`}</BodyText>
        ))}
      </SurfaceCard>
    </ScreenShell>
  );
}
