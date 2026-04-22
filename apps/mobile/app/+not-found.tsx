import { ScreenShell, SectionHeader, ActionLinkButton, ActionRow, SurfaceCard, BodyText } from "../src/components/shell";

export default function NotFoundRoute() {
  return (
    <ScreenShell
      eyebrow="Missing route"
      title="That screen does not exist"
      subtitle="The shell is wired, but this path is not part of the MVP navigation map."
      actions={
        <ActionRow>
          <ActionLinkButton href="/" label="Back to Today" variant="primary" />
        </ActionRow>
      }
    >
      <SectionHeader
        eyebrow="Navigation"
        title="Use the tracked routes"
        body="The current Phase 1 shell only includes Today, Cluster Detail, and Summaries."
      />
      <SurfaceCard title="Known routes" meta="MVP shell map">
        <BodyText>/</BodyText>
        <BodyText>/clusters/[clusterId]</BodyText>
        <BodyText>/summaries?type=daily|standup|weekly</BodyText>
      </SurfaceCard>
    </ScreenShell>
  );
}
