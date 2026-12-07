import { useCallback, useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import { ChevronRight, Globe } from 'lucide-react-native'
import { PickerModal, type PickerOption } from '../src/components/PickerModal'
import {
  loadTerminalLinkOpenMode,
  saveTerminalLinkOpenMode,
  type MobileTerminalLinkOpenMode
} from '../src/storage/preferences'
import { colors, spacing, typography } from '../src/theme/mobile-theme'
import { insetGroupedStyles } from '../src/theme/inset-grouped-styles'
import { LargeTitleScrollView } from '../src/components/LargeTitleHeader'

const LINK_MODE_OPTIONS: PickerOption<MobileTerminalLinkOpenMode>[] = [
  {
    value: 'orca-browser',
    label: 'Orca browser on desktop',
    subtitle: 'Open in the streamed browser from your paired desktop.'
  },
  {
    value: 'phone-browser',
    label: 'Phone browser',
    subtitle: 'Open in Safari, Chrome, or another browser on this phone.'
  }
]

function linkModeLabel(mode: MobileTerminalLinkOpenMode): string {
  return (
    LINK_MODE_OPTIONS.find((option) => option.value === mode)?.label ?? LINK_MODE_OPTIONS[0]!.label
  )
}

export default function BrowserSettingsScreen(): React.JSX.Element {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [linkMode, setLinkMode] = useState<MobileTerminalLinkOpenMode>('orca-browser')
  const [pickerOpen, setPickerOpen] = useState(false)

  useEffect(() => {
    void loadTerminalLinkOpenMode().then(setLinkMode)
  }, [])

  const selectLinkMode = useCallback((mode: MobileTerminalLinkOpenMode) => {
    setLinkMode(mode)
    void saveTerminalLinkOpenMode(mode)
  }, [])

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <LargeTitleScrollView
        title="Browser"
        onBack={() => router.back()}
        contentContainerStyle={[insetGroupedStyles.readable, styles.scrollContent]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.groupHeading}>Links</Text>
        <Text style={styles.groupDescription}>
          Choose where HTTP(S) links tapped in terminal output open.
        </Text>
        <View style={[styles.section, styles.sectionTopGap]}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => setPickerOpen(true)}
          >
            <Globe size={16} color={colors.textSecondary} />
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>Open terminal links</Text>
              <Text style={styles.rowSublabel}>{linkModeLabel(linkMode)}</Text>
            </View>
            <ChevronRight size={16} color={colors.textMuted} />
          </Pressable>
        </View>
      </LargeTitleScrollView>

      <PickerModal<MobileTerminalLinkOpenMode>
        visible={pickerOpen}
        title="Open terminal links"
        options={LINK_MODE_OPTIONS}
        selected={linkMode}
        onSelect={selectLinkMode}
        onClose={() => setPickerOpen(false)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.lg,
    paddingTop: 0
  },
  scrollContent: {
    paddingBottom: spacing.xl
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
  rowPressed: {
    ...insetGroupedStyles.rowPressed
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
