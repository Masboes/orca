import type { TextStyle } from 'react-native'
import { colors, typography } from './mobile-theme'

// The editorial type scale: a serif voice for titles, the system sans for everything you act on.
// Serif styles set no fontWeight: on Android a weight next to a custom family can swap in a synthetic
// bold or the fallback face. The weight lives in the family name instead.
export const typeStyles = {
  // The one big line on a screen (the home greeting).
  display: {
    fontFamily: typography.serifMediumFamily,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: colors.textPrimary
  },
  // A pushed screen's own name, next to the back button.
  screenTitle: {
    fontFamily: typography.serifMediumFamily,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.2,
    color: colors.textPrimary
  },
  // Sheet and header titles: a smaller serif that still reads as a name, not a control.
  sheetTitle: {
    fontFamily: typography.serifMediumFamily,
    fontSize: 19,
    lineHeight: 25,
    color: colors.textPrimary
  },
  // Small spaced capitals over a group of rows: a label, quieter than the rows it names.
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1
  }
} as const satisfies Record<string, TextStyle>
