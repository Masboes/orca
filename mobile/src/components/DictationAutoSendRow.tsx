import { StyleSheet, Switch, Text, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { setDictationAutoSend, useDictationAutoSend } from '../dictation/dictation-auto-send'

/** Settings → Voice: press Enter by itself once a dictation's text is in the terminal. */
export function DictationAutoSendRow() {
  const enabled = useDictationAutoSend()
  return (
    <View style={styles.wrap}>
      <Text style={styles.groupHeading}>AFTER DICTATION</Text>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Send after dictation</Text>
            <Text style={styles.rowSublabel}>
              With live terminal input: press Enter by itself once the text is in the terminal, and
              close the pad.
            </Text>
          </View>
          <Switch
            value={enabled}
            onValueChange={(v) => void setDictationAutoSend(v).catch(() => {})}
            trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
            accessibilityLabel="Send after dictation"
          />
        </View>
      </View>
    </View>
  )
}

// Mirrors app/voice-settings.tsx so this group reads as part of that screen.
const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  groupHeading: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs
  },
  section: { backgroundColor: colors.bgPanel, borderRadius: radii.card, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2
  },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: typography.bodySize, fontWeight: '500', color: colors.textPrimary },
  rowSublabel: { fontSize: typography.bodySize - 2, color: colors.textSecondary, marginTop: 2 }
})
