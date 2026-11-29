import type { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useOnlineStatus } from "@/lib/query/useOnlineStatus";
import { useAppTheme, spacing } from "@/theme";

type Props = PropsWithChildren<{ scroll?: boolean; centered?: boolean }>;

export function AppScreen({
  children,
  scroll = false,
  centered = false,
}: Props) {
  const { colors } = useAppTheme();
  const online = useOnlineStatus();
  const contentStyle = [styles.content, centered && styles.centered];
  const content = (
    <>
      {!online ? (
        <View
          accessibilityLiveRegion="polite"
          style={[
            styles.notice,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text accessibilityRole="alert" style={{ color: colors.text }}>
            Offline. Displayed data may be out of date. Reconnect to refresh and
            save changes.
          </Text>
        </View>
      ) : null}
      {children}
    </>
  );
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={contentStyle}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        <View style={contentStyle}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.xl, gap: spacing.lg },
  centered: { justifyContent: "center" },
  notice: { borderWidth: 1, borderRadius: 8, padding: spacing.md },
});
