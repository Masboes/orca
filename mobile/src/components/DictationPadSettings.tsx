import { Pressable, StyleSheet, Text, View } from 'react-native'
import { PaperSwitch } from './PaperSwitch'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { typeStyles } from '../theme/mobile-type-styles'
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
  setPadGlass,
  setPadOpacity,
  usePadGlass,
  usePadOpacity
} from '../session/floating-dictation/pad-opacity'

/** Settings → Voice: how the floating dictation pad looks and what happens after a dictation. */
export function DictationPadSettings() {
  const enabled = useDictationAutoSend()
  const opacity = usePadOpacity()
  const glass = usePadGlass()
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
            <Text style={styles.rowLabel}>Glass pad (experiment)</Text>
            <Text style={styles.rowSublabel}>
              The pad's keys as frosted glass: the terminal behind them shows through, blurred.
            </Text>
          </View>
          <PaperSwitch
            value={glass}
            onValueChange={(v) => void setPadGlass(v).catch(() => {})}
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
          <PaperSwitch
            value={timerShown}
            onValueChange={(v) => void setTalkTimerShown(v).catch(() => {})}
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
          <PaperSwitch
            value={cues}
            onValueChange={(v) => void setDictationCues(v).catch(() => {})}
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
          <PaperSwitch
            value={marker}
            onValueChange={(v) => void setDictationMarker(v).catch(() => {})}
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
          <PaperSwitch
            value={enabled}
            onValueChange={(v) => void setDictationAutoSend(v).catch(() => {})}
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
    ...typeStyles.sectionLabel,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs
  },
  section: {
    backgroundColor: colors.bgPanel,
    borderRadius: radii.card,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSubtle
  },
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
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginHorizontal: spacing.md
  },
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
