import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { spacing, useAppTheme } from "@/theme";
import { useOnlineStatus } from "@/lib/query/useOnlineStatus";
import { AppButton } from "./AppButton";

type Props = {
  kind: "loading" | "empty" | "error";
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  networkDependent?: boolean;
};

export function FeedbackState({
  kind,
  title,
  description,
  actionLabel,
  onAction,
  networkDependent = true,
}: Props) {
  const { colors } = useAppTheme();
  const online = useOnlineStatus();
  const waitingForConnection =
    kind === "loading" && networkDependent && !online;
  const foreground = kind === "error" ? colors.error : colors.text;
  return (
    <View
      accessibilityLiveRegion={kind === "empty" ? "none" : "polite"}
      style={styles.container}
    >
      {kind === "loading" && !waitingForConnection ? (
        <ActivityIndicator
          accessibilityLabel="Loading"
          color={colors.primary}
        />
      ) : null}
      <Text
        accessibilityRole={kind === "error" ? "alert" : "header"}
        style={[styles.title, { color: foreground }]}
      >
        {waitingForConnection ? "Waiting for connection" : title}
      </Text>
      {waitingForConnection || description ? (
        <Text style={[styles.description, { color: colors.muted }]}>
          {waitingForConnection
            ? "Reconnect to load this information."
            : description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <AppButton onPress={onAction} variant="secondary">
          {actionLabel}
        </AppButton>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md, alignItems: "flex-start" },
  title: { fontSize: 20, fontWeight: "700", lineHeight: 28 },
  description: { fontSize: 16, lineHeight: 24 },
});
