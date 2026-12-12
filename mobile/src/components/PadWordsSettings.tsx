import { useEffect, useRef, useState } from 'react'
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import {
  PAD_WORD_MAX_LENGTH,
  PAD_WORD_TITLE_MAX_LENGTH,
  cleanPadWordText,
  cleanPadWordTitle,
  PAD_WORD_SLOT_NAMES,
  updatePadWord,
  usePadWords,
  type PadWord
} from '../session/floating-dictation/pad-words'

type Field = 'title' | 'text'

/** Settings → Voice: the eight words a slide from the pad's mic types: a short title for the key, the text,
 *  and a "send" switch. */
export function PadWordsSettings() {
  const words = usePadWords()
  // Typed text shows from here at once; each change is also stored, so leaving the screen loses nothing.
  const [drafts, setDrafts] = useState(() => words.map(({ title, text }) => ({ title, text })))
  // Fields typed in on this screen; the others follow the stored words (a late startup load).
  const edited = useRef(new Set<string>())
  useEffect(() => {
    setDrafts((current) =>
      words.map((word, i) => ({
        title: edited.current.has(`${i}:title`) ? current[i]!.title : word.title,
        text: edited.current.has(`${i}:text`) ? current[i]!.text : word.text
      }))
    )
  }, [words])
  const save = (slot: number, change: Partial<PadWord>) => {
    void updatePadWord(slot, change).catch(() => {})
  }
  const type = (slot: number, field: Field, typed: string) => {
    const value = field === 'title' ? cleanPadWordTitle(typed) : cleanPadWordText(typed)
    edited.current.add(`${slot}:${field}`)
    setDrafts((current) =>
      current.map((draft, i) => (i === slot ? { ...draft, [field]: value } : draft))
    )
    save(slot, { [field]: value })
  }
  return (
    <View style={styles.wrap}>
      <Text style={styles.groupHeading}>PAD WORDS</Text>
      <Text style={styles.intro}>
        Slide from the mic toward a key and let go to type its text. Let go on the mic to cancel.
        The key shows the title (or the start of the text). Send presses Enter after the text.
      </Text>
      <View style={styles.section}>
        {PAD_WORD_SLOT_NAMES.map((name, slot) => (
          <View key={name}>
            {slot > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.row}>
              <Text style={styles.slot}>{name}</Text>
              <TextInput
                style={[styles.input, styles.title]}
                value={drafts[slot]?.title ?? ''}
                onChangeText={(typed) => type(slot, 'title', typed)}
                placeholder="Title"
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
                maxLength={PAD_WORD_TITLE_MAX_LENGTH}
                accessibilityLabel={`${name} title`}
              />
              <Text style={styles.sendLabel}>Send</Text>
              <Switch
                value={words[slot]?.send ?? false}
                onValueChange={(send) => save(slot, { send })}
                trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
                thumbColor={colors.textPrimary}
                accessibilityLabel={`${name}: press Enter after the text`}
              />
            </View>
            <TextInput
              style={[styles.input, styles.text]}
              value={drafts[slot]?.text ?? ''}
              onChangeText={(typed) => type(slot, 'text', typed)}
              placeholder="Text to type (empty: key unused)"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={PAD_WORD_MAX_LENGTH}
              accessibilityLabel={`${name} text`}
            />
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
  input: { fontSize: typography.bodySize, color: colors.textPrimary, paddingVertical: spacing.sm },
  title: { flex: 1, fontWeight: '500' },
  text: {
    marginHorizontal: spacing.md + 2,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.button,
    backgroundColor: colors.bgRaised
  },
  sendLabel: { fontSize: typography.metaSize, color: colors.textSecondary },
  divider: { height: 1, backgroundColor: colors.borderSubtle, marginLeft: spacing.md + 2 }
})
