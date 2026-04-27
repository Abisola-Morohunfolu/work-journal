import {
  createButtonPrimitive,
  createChipPrimitive,
  createListRowPrimitive,
  createScreenPrimitive,
  createSectionHeaderPrimitive,
  createSegmentedControlPrimitive,
  createSurfacePrimitive,
  workJournalLightTheme,
  type ButtonVariant,
  type ChipTone,
  type SurfaceTone
} from "@work-journal/ui";
import { Link } from "expo-router";
import type { PropsWithChildren, ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { usePlaceholderSession } from "../session/placeholder-session";
import { toTextStyle, toViewStyle } from "../lib/native-styles";
import type { SummaryType } from "../fixtures/journal";

const theme = workJournalLightTheme;
const screenStyles = createScreenPrimitive(theme);
const sectionHeaderStyles = createSectionHeaderPrimitive(theme);
const listRowStyles = createListRowPrimitive(theme);
const segmentedControlStyles = createSegmentedControlPrimitive(theme);

function createPressedStyle(pressed: boolean) {
  return pressed
    ? {
        opacity: 0.82
      }
    : null;
}

export function ScreenShell({
  actions,
  children,
  eyebrow,
  subtitle,
  title
}: PropsWithChildren<{
  actions?: ReactNode;
  eyebrow: string;
  subtitle: string;
  title: string;
}>) {
  const session = usePlaceholderSession();
  const sessionCardTone: SurfaceTone = session.lastErrorMessage
    ? "danger"
    : "muted";
  const sessionStatusTone: ChipTone = session.lastErrorMessage
    ? "warning"
    : "success";

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={toViewStyle(screenStyles.container)}>
      <ScrollView contentContainerStyle={toViewStyle(screenStyles.content)} style={{ flex: 1 }}>
        {session.status === "signed-in" ? (
          <SurfaceCard
            title={session.workspace.name}
            meta={`Signed in placeholder • ${session.user.name}`}
            tone={sessionCardTone}
          >
            <BodyText>{session.workspace.description}</BodyText>
            <View style={toViewStyle({ display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 8 })}>
              <Chip label={session.user.role} tone="accent" />
              <Chip label={session.workspace.timezone} tone="neutral" />
              <Chip label={session.workspace.syncStatus} tone={sessionStatusTone} />
            </View>
            <MetaText>{session.user.email}</MetaText>
            {session.lastErrorMessage ? (
              <MetaText>{session.lastErrorMessage}</MetaText>
            ) : null}
          </SurfaceCard>
        ) : null}

        <View style={toViewStyle(screenStyles.header)}>
          <Text style={toTextStyle(screenStyles.eyebrow)}>{eyebrow}</Text>
          <Text style={toTextStyle(screenStyles.title)}>{title}</Text>
          <Text style={toTextStyle(screenStyles.subtitle)}>{subtitle}</Text>
        </View>

        {actions}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ActionRow({ children }: PropsWithChildren) {
  return <View style={toViewStyle(screenStyles.actionRow)}>{children}</View>;
}

export function ActionButton({
  label,
  onPress,
  variant = "secondary"
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
}) {
  const buttonStyles = createButtonPrimitive(theme, variant);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [toViewStyle(buttonStyles.container), createPressedStyle(pressed)]}>
      <Text style={toTextStyle(buttonStyles.label)}>{label}</Text>
    </Pressable>
  );
}

export function ActionLinkButton({
  href,
  label,
  variant = "secondary"
}: {
  href: string;
  label: string;
  variant?: ButtonVariant;
}) {
  const buttonStyles = createButtonPrimitive(theme, variant);

  return (
    <Link asChild href={href}>
      <Pressable style={({ pressed }) => [toViewStyle(buttonStyles.container), createPressedStyle(pressed)]}>
        <Text style={toTextStyle(buttonStyles.label)}>{label}</Text>
      </Pressable>
    </Link>
  );
}

export function SurfaceCard({
  body,
  children,
  meta,
  title,
  tone = "default"
}: PropsWithChildren<{
  body?: string;
  meta: string;
  title: string;
  tone?: SurfaceTone;
}>) {
  const surfaceStyles = createSurfacePrimitive(theme, {
    tone
  });

  return (
    <View style={toViewStyle(surfaceStyles.container)}>
      <Text style={toTextStyle(surfaceStyles.meta)}>{meta}</Text>
      <Text style={toTextStyle(surfaceStyles.title)}>{title}</Text>
      {body ? <Text style={toTextStyle(surfaceStyles.body)}>{body}</Text> : null}
      {children}
    </View>
  );
}

export function SectionHeader({
  body,
  eyebrow,
  title
}: {
  body: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <View style={toViewStyle(sectionHeaderStyles.container)}>
      <Text style={toTextStyle(sectionHeaderStyles.eyebrow)}>{eyebrow}</Text>
      <Text style={toTextStyle(sectionHeaderStyles.title)}>{title}</Text>
      <Text style={toTextStyle(sectionHeaderStyles.body)}>{body}</Text>
    </View>
  );
}

export function BodyText({ children }: PropsWithChildren) {
  return (
    <Text
      style={toTextStyle({
        ...theme.typography.scales.body,
        color: theme.colors.ink
      })}
    >
      {children}
    </Text>
  );
}

export function MetaText({ children }: PropsWithChildren) {
  return (
    <Text
      style={toTextStyle({
        ...theme.typography.scales.meta,
        color: theme.colors.inkMuted
      })}
    >
      {children}
    </Text>
  );
}

export function Chip({
  label,
  tone = "neutral"
}: {
  label: string;
  tone?: ChipTone;
}) {
  const chipStyles = createChipPrimitive(theme, tone);

  return (
    <View style={toViewStyle(chipStyles.container)}>
      <Text style={toTextStyle(chipStyles.label)}>{label}</Text>
    </View>
  );
}

export function ListRow({
  body,
  meta,
  title
}: {
  body: string;
  meta: string;
  title: string;
}) {
  return (
    <View style={toViewStyle(listRowStyles.container)}>
      <View style={toViewStyle(listRowStyles.content)}>
        <Text style={toTextStyle(listRowStyles.title)}>{title}</Text>
        <Text style={toTextStyle(listRowStyles.body)}>{body}</Text>
      </View>
      <Text style={toTextStyle(listRowStyles.meta)}>{meta}</Text>
    </View>
  );
}

export function SummaryTypeTabs({ activeType }: { activeType: SummaryType }) {
  const items: Array<{ href: string; label: string; type: SummaryType }> = [
    { href: "/summaries?type=daily", label: "Daily", type: "daily" },
    { href: "/summaries?type=standup", label: "Standup", type: "standup" },
    { href: "/summaries?type=weekly", label: "Weekly", type: "weekly" }
  ];

  return (
    <View style={toViewStyle(segmentedControlStyles.container)}>
      {items.map((item) => {
        const isActive = item.type === activeType;

        return (
          <Link key={item.type} asChild href={item.href}>
            <Pressable
              style={({ pressed }) => [
                toViewStyle(isActive ? segmentedControlStyles.optionActive : segmentedControlStyles.optionIdle),
                createPressedStyle(pressed)
              ]}
            >
              <Text
                style={toTextStyle(
                  isActive ? segmentedControlStyles.optionLabelActive : segmentedControlStyles.optionLabel
                )}
              >
                {item.label}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}
