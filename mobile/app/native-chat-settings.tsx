import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native'
import { MaterialSwitch } from '../src/components/MaterialSwitch'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useSettingsGutter } from '../src/layout/settings-reading-width'
import { useRouter } from 'expo-router'
import { ArrowLeft } from 'lucide-react-native'
import { colors, spacing, typography } from '../src/theme/mobile-theme'
import { settingsChromeStyles } from '../src/theme/segmented-list-styles'
import { useMobileDefaultSessionViewPreference } from '../src/session/use-mobile-default-session-view-preference'

export default function NativeChatSettingsScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const gutter = useSettingsGutter()

  const { defaultView, setDefaultView } = useMobileDefaultSessionViewPreference()
  const chatDefault = defaultView === 'chat'

  return (
    <View style={[styles.container, gutter, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.heading}>Chat UI</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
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
            <MaterialSwitch
              accessibilityLabel="Open sessions in Chat UI"
              value={chatDefault}
              onValueChange={(next) => setDefaultView(next ? 'chat' : 'terminal')}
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
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: spacing.lg
  },
  topRow: { ...settingsChromeStyles.topRow },
  backButton: { ...settingsChromeStyles.backButton },
  heading: { ...settingsChromeStyles.heading },
  groupHeading: { ...settingsChromeStyles.subheader },
  groupDescription: {
    fontSize: typography.bodySize - 1,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingHorizontal: spacing.xs
  },
  section: {
    ...settingsChromeStyles.section
  },
  sectionTopGap: {
    marginTop: spacing.sm
  },
  row: { ...settingsChromeStyles.row },
  rowContent: {
    flex: 1
  },
  rowLabel: { ...settingsChromeStyles.rowLabel },
  rowSublabel: { ...settingsChromeStyles.rowSublabel }
})
