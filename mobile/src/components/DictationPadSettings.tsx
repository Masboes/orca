import { Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { setDictationAutoSend, useDictationAutoSend } from '../dictation/dictation-auto-send'
import { setDictationCues, useDictationCues } from '../dictation/dictation-cues'
import { setDictationMarker, useDictationMarker } from '../dictation/dictation-marker'
import { useDictationTalkTime } from '../dictation/dictation-talk-time'
import {
  VOICE_LOOK_LABELS,
  VOICE_LOOKS,
  setTalkTimerShown,
  setVoiceLook,
  useTalkTimerShown,
  useVoiceLook
} from '../session/floating-dictation/voice-look'
import {
  PAD_OPACITY_CHOICES,
  PAD_RIGHT_KEYS,
  PAD_SCROLL_OPACITY_CHOICES,
  setPadGlass,
  setPadRightKey,
  setPadScrollOpacity,
  setPadOpacity,
  usePadGlass,
  usePadOpacity,
  usePadRightKey,
  usePadScrollOpacity
} from '../session/floating-dictation/pad-opacity'

/** Settings → Voice: how the floating dictation pad looks and what happens after a dictation. */
export function DictationPadSettings() {
  const enabled = useDictationAutoSend()
  const opacity = usePadOpacity()
  const glass = usePadGlass()
  const rightKey = usePadRightKey()
  const scrollOpacity = usePadScrollOpacity()
  const voiceLook = useVoiceLook()
  const cues = useDictationCues()
  const marker = useDictationMarker()
  const timerShown = useTalkTimerShown()
  const talkTime = useDictationTalkTime()
  const minutes = (seconds: number) => `${(seconds / 60).toFixed(1)} min`
  // OpenAI GPT-Transcribe lists 0.0045 USD per minute; ElevenLabs depends on the plan, so no estimate.
  const openAICost = (talkTime.seconds.openai / 60) * 0.0045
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
            <Text style={styles.rowLabel}>Voice look</Text>
            <Text style={styles.rowSublabel}>What the pad shows while you talk.</Text>
            <View style={[styles.segments, styles.segmentsWrap]}>
              {VOICE_LOOKS.map((look) => (
                <Pressable
                  key={look}
                  style={[styles.segment, voiceLook === look && styles.segmentOn]}
                  onPress={() => void setVoiceLook(look).catch(() => {})}
                  accessibilityRole="button"
                  accessibilityState={{ selected: voiceLook === look }}
                >
                  <Text style={[styles.segmentText, voiceLook === look && styles.segmentTextOn]}>
                    {VOICE_LOOK_LABELS[look]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Pad while scrolling</Text>
            <Text style={styles.rowSublabel}>
              The pad fades while you scroll the terminal. 100% keeps it as it is.
            </Text>
          </View>
          <View style={styles.segments}>
            {PAD_SCROLL_OPACITY_CHOICES.map((choice) => (
              <Pressable
                key={choice}
                style={[styles.segment, scrollOpacity === choice && styles.segmentOn]}
                onPress={() => void setPadScrollOpacity(choice).catch(() => {})}
                accessibilityRole="button"
                accessibilityState={{ selected: scrollOpacity === choice }}
              >
                <Text
                  style={[styles.segmentText, scrollOpacity === choice && styles.segmentTextOn]}
                >
                  {Math.round(choice * 100)}%
                </Text>
              </Pressable>
            ))}
          </View>
        </View>{' '}
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Pad right key</Text>
            <Text style={styles.rowSublabel}>
              Tab accepts a suggested message; Hide closes the pad. While recording it is always
              Hide.
            </Text>
          </View>
          <View style={styles.segments}>
            {PAD_RIGHT_KEYS.map((key) => (
              <Pressable
                key={key}
                style={[styles.segment, rightKey === key && styles.segmentOn]}
                onPress={() => void setPadRightKey(key).catch(() => {})}
                accessibilityRole="button"
                accessibilityState={{ selected: rightKey === key }}
              >
                <Text style={[styles.segmentText, rightKey === key && styles.segmentTextOn]}>
                  {key === 'tab' ? 'Tab' : 'Hide'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Glass pad (experiment)</Text>
            <Text style={styles.rowSublabel}>
              The pad's keys as frosted glass: the terminal behind them shows through, blurred.
            </Text>
          </View>
          <Switch
            value={glass}
            onValueChange={(v) => void setPadGlass(v).catch(() => {})}
            trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
            accessibilityLabel="Glass pad"
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Show talk timer</Text>
            <Text style={styles.rowSublabel}>
              How long the current recording runs, above the pad.
            </Text>
          </View>
          <Switch
            value={timerShown}
            onValueChange={(v) => void setTalkTimerShown(v).catch(() => {})}
            trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
            accessibilityLabel="Show talk timer"
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Click and buzz</Text>
            <Text style={styles.rowSublabel}>
              A short tone and vibration when the mic starts and stops.
            </Text>
          </View>
          <Switch
            value={cues}
            onValueChange={(v) => void setDictationCues(v).catch(() => {})}
            trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
            accessibilityLabel="Click and buzz"
          />
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Mark dictated text</Text>
            <Text style={styles.rowSublabel}>
              Starts each dictation with [dictated], so Claude knows names and odd words may be
              misheard.
            </Text>
          </View>
          <Switch
            value={marker}
            onValueChange={(v) => void setDictationMarker(v).catch(() => {})}
            trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
            thumbColor={colors.textPrimary}
            accessibilityLabel="Mark dictated text"
          />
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
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={styles.rowContent}>
            <Text style={styles.rowLabel}>Talk time this month</Text>
            <Text style={styles.rowSublabel}>
              ElevenLabs {minutes(talkTime.seconds.elevenlabs)} · OpenAI{' '}
              {minutes(talkTime.seconds.openai)}
              {openAICost > 0 ? ` (about ${openAICost.toFixed(2)} USD)` : ''} · Desktop{' '}
              {minutes(talkTime.seconds.desktop)}
            </Text>
          </View>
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
  segmentsWrap: { flexWrap: 'wrap', alignSelf: 'flex-start', marginTop: spacing.sm },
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
