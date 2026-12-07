import { useState } from 'react'
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import {
  saveElevenLabsApiKey,
  setElevenLabsDictationOptions,
  useElevenLabsDictation
} from '../dictation/elevenlabs-dictation-settings'
import type { ElevenLabsDictationLanguage } from '../dictation/elevenlabs-transcription'

const LANGUAGES: { value: ElevenLabsDictationLanguage; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'nl+en', label: 'NL + EN' },
  { value: 'en+nl', label: 'EN + NL' }
]

function isPlausibleKey(value: string): boolean {
  return /^[A-Za-z0-9_-]{16,200}$/.test(value)
}

/** Dictation through ElevenLabs Scribe with the user's own key; works without a desktop connection. */
export function ElevenLabsDictationSection() {
  const settings = useElevenLabsDictation()
  const [draftKey, setDraftKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async (task: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await task()
    } catch {
      setError('Could not save to this phone’s secure storage.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.groupHeading}>ELEVENLABS</Text>
      <View style={styles.section}>
        {settings.hasKey ? (
          <>
            <View style={styles.row}>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>Dictate with ElevenLabs</Text>
                <Text style={styles.rowSublabel}>
                  Your recording (up to 5 minutes) is sent to ElevenLabs Scribe when you stop and
                  comes back without filler words. Used instead of the desktop model.
                </Text>
              </View>
              <Switch
                value={settings.enabled}
                disabled={busy}
                onValueChange={(v) => void run(() => setElevenLabsDictationOptions({ enabled: v }))}
                trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
                thumbColor={colors.textPrimary}
                accessibilityLabel="Dictate with ElevenLabs"
              />
            </View>
            <View style={styles.separator} />
            <View style={styles.row}>
              <Text style={[styles.rowLabel, styles.rowContent]}>Languages</Text>
              <View style={styles.segmented}>
                {LANGUAGES.map((option) => {
                  const active = settings.language === option.value
                  return (
                    <Pressable
                      key={option.value}
                      disabled={busy}
                      style={[styles.segment, active && styles.segmentActive]}
                      onPress={() =>
                        void run(() => setElevenLabsDictationOptions({ language: option.value }))
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  )
                })}
              </View>
            </View>
            <View style={styles.separator} />
            <Pressable
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              onPress={() => void run(() => saveElevenLabsApiKey(null))}
              accessibilityRole="button"
            >
              <Text style={styles.removeText}>Remove API key</Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.keyEntry}>
            <Text style={styles.rowSublabel}>
              Paste an ElevenLabs API key with speech-to-text access. The key stays in this phone’s
              secure storage; the key and your recordings go only to ElevenLabs.
            </Text>
            <TextInput
              style={styles.input}
              value={draftKey}
              onChangeText={(value) => {
                setDraftKey(value)
                setError(null)
              }}
              placeholder="API key"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              secureTextEntry
              accessibilityLabel="ElevenLabs API key"
            />
            <Pressable
              style={({ pressed }) => [
                styles.saveButton,
                (!isPlausibleKey(draftKey.trim()) || busy || pressed) && styles.saveDisabled
              ]}
              disabled={!isPlausibleKey(draftKey.trim()) || busy}
              onPress={() =>
                void run(async () => {
                  await saveElevenLabsApiKey(draftKey)
                  await setElevenLabsDictationOptions({ enabled: true })
                  setDraftKey('')
                })
              }
              accessibilityRole="button"
            >
              <Text style={styles.saveText}>Save key</Text>
            </Pressable>
            {settings.enabled ? (
              // ElevenLabs is on but its key is gone or unreadable: dictation stops until a key or "off" is chosen.
              <Pressable
                style={({ pressed }) => [styles.offButton, pressed && styles.rowPressed]}
                disabled={busy}
                onPress={() => void run(() => setElevenLabsDictationOptions({ enabled: false }))}
                accessibilityRole="button"
              >
                <Text style={styles.removeText}>Turn off ElevenLabs (use the desktop model)</Text>
              </Pressable>
            ) : null}
          </View>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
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
  rowPressed: { backgroundColor: colors.bgRaised },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: typography.bodySize, fontWeight: '500', color: colors.textPrimary },
  rowSublabel: { fontSize: typography.bodySize - 2, color: colors.textSecondary, marginTop: 2 },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginHorizontal: spacing.md
  },
  segmented: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgBase,
    borderRadius: radii.button,
    padding: 2
  },
  segment: { paddingHorizontal: spacing.sm, paddingVertical: 6, borderRadius: radii.button - 1 },
  segmentActive: { backgroundColor: colors.bgRaised },
  segmentText: { fontSize: typography.metaSize, color: colors.textSecondary, fontWeight: '600' },
  segmentTextActive: { color: colors.textPrimary },
  keyEntry: { padding: spacing.md + 2, gap: spacing.sm },
  input: {
    backgroundColor: colors.bgBase,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radii.row,
    color: colors.textPrimary,
    fontSize: typography.bodySize,
    paddingHorizontal: spacing.md,
    paddingVertical: 10
  },
  saveButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceBright,
    borderRadius: radii.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  saveDisabled: { opacity: 0.4 },
  saveText: { color: colors.bgBase, fontWeight: '600', fontSize: typography.bodySize },
  offButton: { alignSelf: 'flex-start', paddingVertical: spacing.xs },
  removeText: { color: colors.statusRed, fontSize: typography.bodySize, fontWeight: '500' },
  error: { color: colors.statusRed, fontSize: typography.metaSize, marginTop: spacing.sm }
})
