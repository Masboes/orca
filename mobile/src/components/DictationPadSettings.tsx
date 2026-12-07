import { Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { setDictationAutoSend, useDictationAutoSend } from '../dictation/dictation-auto-send'
import {
  PAD_OPACITY_CHOICES,
  setPadOpacity,
  usePadOpacity
} from '../session/floating-dictation/pad-opacity'

/** Settings → Voice: how the floating dictation pad looks and what happens after a dictation. */
export function DictationPadSettings() {
  const enabled = useDictationAutoSend()
  const opacity = usePadOpacity()
  return (
    <View style={styles.wrap}>
      <Text style={styles.groupHeading}>DICTATION PAD</Text>
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Pad opacity</Text>
            <Text style={styles.rowSublabel}>Lower lets the terminal show through the pad.</Text>
          </View>
          <View style={styles.segments}>
            {PAD_OPACITY_CHOICES.map((choice) => (
              <Pressable
                key={choice}
                style={[styles.segment, opacity === choice && styles.segmentOn]}
                onPress={() => void setPadOpacity(choice).catch(() => {})}
                accessibilityRole="button"
                accessibilityState={{ selected: opacity === choice }}
              >
                <Text style={[styles.segmentText, opacity === choice && styles.segmentTextOn]}>
                  {Math.round(choice * 100)}%
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Send after dictation</Text>
            <Text style={styles.rowSublabel}>
              With live terminal input: press Enter by itself once the text is in the terminal.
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
  rowSublabel: { fontSize: typography.bodySize - 2, color: colors.textSecondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.borderSubtle, marginLeft: spacing.md + 2 },
  segments: {
    flexDirection: 'row',
    borderRadius: radii.button,
    backgroundColor: colors.bgRaised,
    padding: 2
  },
  segment: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.button - 2 },
  segmentOn: { backgroundColor: colors.bgBase },
  segmentText: { fontSize: typography.metaSize, color: colors.textSecondary, fontWeight: '500' },
  segmentTextOn: { color: colors.textPrimary }
})
