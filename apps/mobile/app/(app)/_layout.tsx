import { Redirect, Stack } from "expo-router";

import { usePlaceholderSession } from "../../src/session/placeholder-session";

export default function SignedInLayout() {
  const session = usePlaceholderSession();

  if (session.status === "loading") {
    return null;
  }

  if (session.status !== "signed-in") {
    return <Redirect href="/sign-in" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false
      }}
    />
  );
}
