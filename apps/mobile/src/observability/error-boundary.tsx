import { workJournalLightTheme } from "@work-journal/ui";
import { Component, type ErrorInfo, type PropsWithChildren } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { toTextStyle, toViewStyle } from "../lib/native-styles";
import { logClientEvent, serializeClientError } from "./logging";

interface ClientErrorBoundaryState {
  error: Error | null;
}

const theme = workJournalLightTheme;

export class ClientErrorBoundary extends Component<
  PropsWithChildren,
  ClientErrorBoundaryState
> {
  override state: ClientErrorBoundaryState = {
    error: null
  };

  static getDerivedStateFromError(error: Error): ClientErrorBoundaryState {
    return {
      error
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logClientEvent("error", "client.render.crashed", {
      componentStack: errorInfo.componentStack,
      error: serializeClientError(error)
    });
  }

  override render() {
    if (!this.state.error) {
      return this.props.children;
    }

    return (
      <SafeAreaView
        edges={["top", "left", "right", "bottom"]}
        style={toViewStyle({
          backgroundColor: theme.colors.page,
          flex: 1,
          padding: 24
        })}
      >
        <View
          style={toViewStyle({
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: 28,
            borderWidth: 1,
            display: "flex",
            gap: 16,
            padding: 24
          })}
        >
          <Text
            style={toTextStyle({
              ...theme.typography.scales.eyebrow,
              color: theme.colors.danger
            })}
          >
            Client observability
          </Text>
          <Text
            style={toTextStyle({
              ...theme.typography.scales.title,
              color: theme.colors.ink
            })}
          >
            The shell hit a render failure
          </Text>
          <Text
            style={toTextStyle({
              ...theme.typography.scales.body,
              color: theme.colors.ink
            })}
          >
            {this.state.error.message}
          </Text>
          <Pressable
            onPress={() => {
              this.setState({
                error: null
              });
            }}
            style={({ pressed }) => [
              toViewStyle({
                alignItems: "center",
                backgroundColor: theme.colors.accent,
                borderRadius: 999,
                justifyContent: "center",
                minHeight: 52,
                paddingHorizontal: 18
              }),
              pressed
                ? {
                    opacity: 0.86
                  }
                : null
            ]}
          >
            <Text
              style={toTextStyle({
                ...theme.typography.scales.label,
                color: theme.colors.accentInk
              })}
            >
              Try rendering again
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }
}
