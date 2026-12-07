import { useState } from 'react'
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import {
  CLOUD_DICTATION_PROVIDER_NAMES,
  CLOUD_DICTATION_PROVIDERS,
  saveCloudDictationApiKey,
  setCloudDictationOptions,
  useCloudDictation,
  type CloudDictationProvider
} from '../dictation/cloud-dictation-settings'
import type { CloudDictationLanguage } from '../dictation/cloud-dictation-language'

const LANGUAGES: { value: CloudDictationLanguage; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'nl+en', label: 'NL + EN' },
  { value: 'en+nl', label: 'EN + NL' }
]

function isPlausibleKey(value: string): boolean {
  return /^[A-Za-z0-9_-]{16,300}$/.test(value)
}

const PROVIDER_TEXT: Record<CloudDictationProvider, { about: string; keyHelp: string }> = {
  elevenlabs: {
    about:
      'Your recording (up to 30 minutes) is sent to ElevenLabs Scribe when you stop and comes back without filler words.',
    keyHelp: 'Paste an ElevenLabs API key with speech-to-text access.'
  },
  openai: {
    about:
      'Your recording (up to 12 minutes) is sent to OpenAI GPT-Transcribe when you stop and comes back word for word.',
    keyHelp: 'Paste an OpenAI API key (platform.openai.com → API keys).'
  }
}

/** Dictation through a cloud speech model with the user's own key; works without a desktop connection. */
export function CloudDictationSection() {
  const settings = useCloudDictation()
  const name = CLOUD_DICTATION_PROVIDER_NAMES[settings.provider]
  // One draft per model: a key belongs to the field it was typed in, even while a model switch is saving.
  const [drafts, setDrafts] = useState<Record<CloudDictationProvider, string>>({
    elevenlabs: '',
    openai: ''
  })
  const draftKey = drafts[settings.provider]
  const setDraftKey = (provider: CloudDictationProvider, value: string) =>
    setDrafts((current) => ({ ...current, [provider]: value }))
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
      <Text style={styles.groupHeading}>CLOUD DICTATION</Text>
      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={[styles.rowLabel, styles.rowContent]}>Model</Text>
          <View style={styles.segmented}>
            {CLOUD_DICTATION_PROVIDERS.map((provider) => {
              const active = settings.provider === provider
              return (
                <Pressable
                  key={provider}
                  disabled={busy}
                  style={[styles.segment, active && styles.segmentActive]}
                  onPress={() => {
                    if (active) {
                      return
                    }
                    void run(() => setCloudDictationOptions({ provider }))
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {CLOUD_DICTATION_PROVIDER_NAMES[provider]}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
        <View style={styles.separator} />
        {settings.hasKey ? (
          <>
            <View style={styles.row}>
              <View style={styles.rowContent}>
                <Text style={styles.rowLabel}>Dictate with {name}</Text>
                <Text style={styles.rowSublabel}>
                  {PROVIDER_TEXT[settings.provider].about} Used instead of the desktop model.
                </Text>
              </View>
              <Switch
                value={settings.enabled}
                disabled={busy}
                onValueChange={(v) => void run(() => setCloudDictationOptions({ enabled: v }))}
                trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
                thumbColor={colors.textPrimary}
                accessibilityLabel={`Dictate with ${name}`}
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
                        void run(() => setCloudDictationOptions({ language: option.value }))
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
              onPress={() => void run(() => saveCloudDictationApiKey(settings.provider, null))}
              accessibilityRole="button"
            >
              <Text style={styles.removeText}>Remove {name} API key</Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.keyEntry}>
            <Text style={styles.rowSublabel}>
              {PROVIDER_TEXT[settings.provider].keyHelp} The key stays in this phone’s secure
              storage; the key and your recordings go only to {name}.
            </Text>
            <TextInput
              style={styles.input}
              value={draftKey}
              editable={!busy}
              onChangeText={(value) => {
                setDraftKey(settings.provider, value)
                setError(null)
              }}
              placeholder="API key"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="off"
              secureTextEntry
              accessibilityLabel={`${name} API key`}
            />
            <Pressable
              style={({ pressed }) => [
                styles.saveButton,
                (!isPlausibleKey(draftKey.trim()) || busy || pressed) && styles.saveDisabled
              ]}
              disabled={!isPlausibleKey(draftKey.trim()) || busy}
              onPress={() =>
                void run(async () => {
                  const provider = settings.provider
                  await saveCloudDictationApiKey(provider, drafts[provider])
                  await setCloudDictationOptions({ enabled: true })
                  setDraftKey(provider, '')
                })
              }
              accessibilityRole="button"
            >
              <Text style={styles.saveText}>Save key</Text>
            </Pressable>
            {settings.enabled ? (
              // The model is on but its key is gone or unreadable: dictation stops until a key or "off" is chosen.
              <Pressable
                style={({ pressed }) => [styles.offButton, pressed && styles.rowPressed]}
                disabled={busy}
                onPress={() => void run(() => setCloudDictationOptions({ enabled: false }))}
                accessibilityRole="button"
              >
                <Text style={styles.removeText}>Turn off {name} (use the desktop model)</Text>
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
