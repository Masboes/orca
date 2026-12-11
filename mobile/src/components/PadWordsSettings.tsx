import { useEffect, useRef, useState } from 'react'
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import {
  PAD_WORD_MAX_LENGTH,
  PAD_WORD_SLOT_NAMES,
  updatePadWord,
  usePadWords,
  type PadWord
} from '../session/floating-dictation/pad-words'

/** Settings → Voice: the eight words a slide from the pad's mic types, each with its own "send" switch. */
export function PadWordsSettings() {
  const words = usePadWords()
  // Typed text is kept here and stored when the field is left, so each keystroke is not a write.
  const [drafts, setDrafts] = useState(() => words.map((word) => word.text))
  // Slots typed in since their last save; the others follow the stored words (a late startup load).
  const edited = useRef(new Set<number>())
  useEffect(() => {
    setDrafts((current) =>
      words.map((word, i) => (edited.current.has(i) ? current[i]! : word.text))
    )
  }, [words])
  const save = (slot: number, change: Partial<PadWord>) => {
    void updatePadWord(slot, change).catch(() => {})
  }
  return (
    <View style={styles.wrap}>
      <Text style={styles.groupHeading}>PAD WORDS</Text>
      <Text style={styles.intro}>
        Slide from the mic toward a key and let go to type its word. Let go on the mic to cancel.
        Send presses Enter after the word.
      </Text>
      <View style={styles.section}>
        {PAD_WORD_SLOT_NAMES.map((name, slot) => (
          <View key={name}>
            {slot > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.row}>
              <Text style={styles.slot}>{name}</Text>
              <TextInput
                style={styles.input}
                value={drafts[slot] ?? ''}
                onChangeText={(text) => {
                  edited.current.add(slot)
                  setDrafts((current) => current.map((draft, i) => (i === slot ? text : draft)))
                }}
                onEndEditing={() => {
                  if (edited.current.delete(slot)) {
                    save(slot, { text: (drafts[slot] ?? '').slice(0, PAD_WORD_MAX_LENGTH) })
                  }
                }}
                placeholder="(empty)"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={PAD_WORD_MAX_LENGTH}
                accessibilityLabel={`${name} word`}
              />
              <Text style={styles.sendLabel}>Send</Text>
              <Switch
                value={words[slot]?.send ?? false}
                onValueChange={(send) => save(slot, { send })}
                trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
                thumbColor={colors.textPrimary}
                accessibilityLabel={`${name}: press Enter after the word`}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  )
}

// Mirrors DictationPadSettings so this group reads as part of the same screen.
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
  intro: {
    fontSize: typography.bodySize - 2,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs
  },
  section: { backgroundColor: colors.bgPanel, borderRadius: radii.card, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md + 2
  },
  slot: { width: 92, fontSize: typography.metaSize, color: colors.textSecondary },
  input: {
    flex: 1,
    fontSize: typography.bodySize,
    color: colors.textPrimary,
    paddingVertical: spacing.sm
  },
  sendLabel: { fontSize: typography.metaSize, color: colors.textSecondary },
  divider: { height: 1, backgroundColor: colors.borderSubtle, marginLeft: spacing.md + 2 }
})
