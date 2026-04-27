import { useSignIn } from "@clerk/expo/legacy";
import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  type TextStyle,
  type ViewStyle
} from "react-native";

import { workJournalLightTheme } from "@work-journal/ui";

import {
  ActionRow,
  BodyText,
  MetaText,
  ScreenShell,
  SectionHeader,
  SurfaceCard
} from "../src/components/shell";
import { toViewStyle } from "../src/lib/native-styles";
import {
  formatClientErrorMessage,
  logClientEvent,
  serializeClientError
} from "../src/observability/logging";
import { usePlaceholderSession } from "../src/session/placeholder-session";

const theme = workJournalLightTheme;

const fieldContainerStyle = toViewStyle({
  display: "flex",
  gap: 8
});

const inputStyle: TextStyle = {
  ...theme.typography.scales.body,
  backgroundColor: theme.colors.surface,
  borderColor: theme.colors.border,
  borderRadius: 18,
  borderWidth: 1,
  color: theme.colors.ink,
  paddingHorizontal: 16,
  paddingVertical: 14
};

const labelStyle: TextStyle = {
  ...theme.typography.scales.meta,
  color: theme.colors.inkMuted
};

const authButtonStyle: ViewStyle = {
  alignItems: "center",
  borderRadius: 999,
  justifyContent: "center",
  minHeight: 52,
  paddingHorizontal: 18
};

const authButtonLabelStyle: TextStyle = {
  ...theme.typography.scales.label
};

function AuthSubmitButton({
  disabled,
  label,
  onPress
}: {
  disabled?: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        authButtonStyle,
        {
          backgroundColor: disabled
            ? theme.colors.surfaceMuted
            : theme.colors.accent,
          opacity: pressed ? 0.86 : 1
        }
      ]}
    >
      <Text
        style={[
          authButtonLabelStyle,
          {
            color: disabled ? theme.colors.inkMuted : theme.colors.accentInk
          }
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function DevelopmentSignInPanel() {
  const router = useRouter();
  const session = usePlaceholderSession();
  const [email, setEmail] = useState(session.user.email);
  const [name, setName] = useState(session.user.name);

  return (
    <>
      <SectionHeader
        eyebrow="Development auth"
        title="Use the local development session"
        body="When Clerk keys are not configured, the app still exposes an explicit sign-in step so the authenticated shell and API bearer-token flow can be exercised locally."
      />

      <SurfaceCard title="Development session" meta="Local-only auth fallback" tone="accent">
        <View style={fieldContainerStyle}>
          <Text style={labelStyle}>Email</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
            style={inputStyle}
            value={email}
          />
        </View>

        <View style={fieldContainerStyle}>
          <Text style={labelStyle}>Display name</Text>
          <TextInput
            autoCapitalize="words"
            onChangeText={setName}
            style={inputStyle}
            value={name}
          />
        </View>

        <ActionRow>
          <AuthSubmitButton
            label="Continue with development auth"
            onPress={() => {
              void session
                .signInDevelopment({
                  email,
                  name
                })
                .then(() => {
                  router.replace("/(app)");
                });
            }}
          />
        </ActionRow>
      </SurfaceCard>
    </>
  );
}

function ClerkSignInPanel() {
  const router = useRouter();
  const { isLoaded, setActive, signIn } = useSignIn();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    if (!isLoaded) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await signIn.create({
        identifier: email.trim(),
        password
      });

      if (result.status !== "complete" || !result.createdSessionId) {
        logClientEvent("warn", "client.auth.additional_verification_required", {
          email: email.trim(),
          status: result.status
        });
        setErrorMessage(
          "Additional verification is required before this session can continue."
        );
        return;
      }

      await setActive({
        session: result.createdSessionId
      });
      router.replace("/(app)");
    } catch (error) {
      const message = formatClientErrorMessage(
        error,
        "Unable to sign in right now."
      );

      logClientEvent("error", "client.auth.sign_in_failed", {
        email: email.trim(),
        error: serializeClientError(error)
      });

      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <SectionHeader
        eyebrow="Clerk auth"
        title="Sign in with email and password"
        body="This route uses Clerk session tokens for both web and native clients, matching the Phase 1 bearer-token API contract."
      />

      <SurfaceCard title="Clerk session" meta="Managed auth provider" tone="accent">
        <View style={fieldContainerStyle}>
          <Text style={labelStyle}>Email</Text>
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            onChangeText={setEmail}
            style={inputStyle}
            value={email}
          />
        </View>

        <View style={fieldContainerStyle}>
          <Text style={labelStyle}>Password</Text>
          <TextInput
            onChangeText={setPassword}
            secureTextEntry
            style={inputStyle}
            value={password}
          />
        </View>

        {errorMessage ? <MetaText>{errorMessage}</MetaText> : null}

        <ActionRow>
          <AuthSubmitButton
            disabled={
              isSubmitting ||
              !isLoaded ||
              email.trim().length === 0 ||
              password.length === 0
            }
            label={isSubmitting ? "Signing in..." : "Continue with Clerk"}
            onPress={() => {
              void submit();
            }}
          />
        </ActionRow>
      </SurfaceCard>
    </>
  );
}

export default function SignInRoute() {
  const session = usePlaceholderSession();

  if (session.status === "signed-in") {
    return <Redirect href="/(app)" />;
  }

  if (session.status === "loading") {
    return null;
  }

  return (
    <ScreenShell
      eyebrow="Auth"
      title="Sign in"
      subtitle="The universal client now enforces an authenticated boundary before the app shell is reachable on web or mobile."
    >
      {session.mode === "clerk" ? (
        <ClerkSignInPanel />
      ) : (
        <DevelopmentSignInPanel />
      )}

      <SurfaceCard title="What happens next" meta="Phase 1 auth contract" tone="muted">
        <BodyText>
          Signed-in requests use a bearer token when calling the API.
        </BodyText>
        <BodyText>
          Workspace bootstrap lands next on top of the same authenticated session.
        </BodyText>
      </SurfaceCard>
    </ScreenShell>
  );
}
