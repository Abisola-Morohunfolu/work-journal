import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";

import { workJournalLightTheme } from "@work-journal/ui";

import { PlaceholderSessionProvider } from "../src/session/placeholder-session";

export default function RootLayout() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <PlaceholderSessionProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: workJournalLightTheme.colors.page
            }
          }}
        />
      </PlaceholderSessionProvider>
    </SafeAreaProvider>
  );
}
