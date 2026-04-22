import {
  ActionLinkButton,
  ActionRow,
  BodyText,
  ScreenShell,
  SectionHeader,
  SurfaceCard
} from "../src/components/shell";
import { defaultPlaceholderSession } from "../src/session/placeholder-session";

export default function SignInRoute() {
  return (
    <ScreenShell
      eyebrow="Auth"
      title="Sign in placeholder"
      subtitle="Clerk will replace this route later. For now, the app shell assumes a signed-in user and exposes the authenticated flow."
      actions={
        <ActionRow>
          <ActionLinkButton href="/(app)" label="Continue to app" variant="primary" />
        </ActionRow>
      }
    >
      <SectionHeader
        eyebrow="Why this exists"
        title="Native shell contract"
        body="The mobile client now has an explicit auth boundary instead of assuming every route is already inside the signed-in experience."
      />

      <SurfaceCard title={defaultPlaceholderSession.user.name} meta="Demo user context" tone="accent">
        <BodyText>{defaultPlaceholderSession.user.email}</BodyText>
        <BodyText>{defaultPlaceholderSession.workspace.name}</BodyText>
      </SurfaceCard>
    </ScreenShell>
  );
}

