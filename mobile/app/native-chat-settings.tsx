import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { colors, spacing, typography, switchColors } from '../src/theme/mobile-theme'
import { insetGroupedStyles } from '../src/theme/inset-grouped-styles'
import { LargeTitleHeader } from '../src/components/LargeTitleHeader'
import { useMobileDefaultSessionViewPreference } from '../src/session/use-mobile-default-session-view-preference'

export default function NativeChatSettingsScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()

  const { defaultView, setDefaultView } = useMobileDefaultSessionViewPreference()
  const chatDefault = defaultView === 'chat'

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <LargeTitleHeader title="Chat UI" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={[
          insetGroupedStyles.readable,
          { paddingBottom: insets.bottom + spacing.lg }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.groupHeading}>Default view</Text>
        <Text style={styles.groupDescription}>
          Choose how supported agent sessions (Claude, Codex, and other chat-capable agents) open on
          this device. Terminal shows the raw CLI; Chat UI shows a chat interface like the desktop
          app. You can still switch any individual session from its long-press menu.
        </Text>
        <View style={[styles.section, styles.sectionTopGap]}>
          <View style={styles.row}>
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Open sessions in Chat UI</Text>
              <Text style={styles.rowSublabel}>{chatDefault ? 'On' : 'Off'}</Text>
            </View>
            <Switch
              accessibilityLabel="Open sessions in Chat UI"
              value={chatDefault}
              onValueChange={(next) => setDefaultView(next ? 'chat' : 'terminal')}
              {...switchColors}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.lg
  },
  groupHeading: {
    ...insetGroupedStyles.sectionHeader,
    marginTop: 0
  },
  groupDescription: {
    fontSize: typography.bodySize - 1,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.xs
  },
  section: {
    ...insetGroupedStyles.card
  },
  sectionTopGap: {
    marginTop: spacing.sm
  },
  row: {
    ...insetGroupedStyles.row
  },
  rowContent: {
    flex: 1
  },
  rowLabel: {
    fontSize: typography.rowSize,
    color: colors.textPrimary
  },
  rowSublabel: {
    ...insetGroupedStyles.rowHint,
    marginTop: 2
  }
})
