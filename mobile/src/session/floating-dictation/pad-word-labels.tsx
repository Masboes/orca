import { StyleSheet, Text, View } from 'react-native'
import { CornerDownLeft } from 'lucide-react-native'
import { colors } from '../../theme/mobile-theme'
import { PAD, PAD_KEY_CIRCLES } from './floating-dictation-pad-styles'
import { PAD_WORD_SLOT_NAMES, padWordTitle, type PadWord } from './pad-words'

// Round like the pad's keys, a little larger so a short title fits on two lines.
const LABEL = 56

/** While the thumb slides from the mic: the eight keys show their words, the one it points at raised. */
export function PadWordLabels({
  words,
  selected
}: {
  words: readonly PadWord[]
  selected: number | null
}) {
  return (
    <View style={styles.layer} pointerEvents="none">
      {words.map((word, slot) => {
        const key = PAD_KEY_CIRCLES[slot]!
        const active = slot === selected
        return (
          <View
            key={PAD_WORD_SLOT_NAMES[slot]}
            style={[
              styles.label,
              {
                left: PAD.size / 2 + key.dx - LABEL / 2,
                top: PAD.size / 2 + key.dy - LABEL / 2
              },
              active && styles.active
            ]}
          >
            <Text
              style={[styles.text, !word.text && styles.empty]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {word.text ? padWordTitle(word) : '—'}
            </Text>
            {word.send && word.text ? (
              <CornerDownLeft size={10} color={colors.textMuted} strokeWidth={2.4} />
            ) : null}
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  // Elevated as a whole: Android orders siblings by elevation, and the keys beside this layer have 2.
  layer: { ...StyleSheet.absoluteFillObject, elevation: 3 },
  label: {
    position: 'absolute',
    width: LABEL,
    height: LABEL,
    borderRadius: LABEL / 2,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgPanel,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    // Above the raised keys (elevation 2), which Android would otherwise draw over the words.
    elevation: 3
  },
  active: {
    backgroundColor: colors.bgRaised,
    borderColor: colors.textSecondary,
    transform: [{ scale: 1.12 }]
  },
  text: { fontSize: 11, lineHeight: 13, color: colors.textPrimary, textAlign: 'center' },
  empty: { color: colors.textMuted }
})
