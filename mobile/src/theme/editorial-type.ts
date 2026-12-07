import type { TextStyle } from 'react-native'
import { colors, spacing, typography } from './mobile-theme'

// Editorial hierarchy: a calm serif for what a screen or group is about, the system sans
// for everything you act on. Lora is set at its regular weight — on Android a fontWeight
// on a custom family swaps in a faux bold, so weight comes from the family name instead.
// Plain objects so screens can spread them into their own StyleSheet with local margins.
export const editorialText = {
  // The one greeting on the home screen.
  display: {
    fontFamily: typography.serifFamily,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: colors.textPrimary
  },
  // A screen's own title: Settings, Voice.
  screenTitle: {
    fontFamily: typography.serifFamily,
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.2,
    color: colors.textPrimary
  },
  // A group of cards on a page: Desktops, Resume, Tasks.
  sectionTitle: {
    fontFamily: typography.serifFamily,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs
  },
  // Compact title inside a header bar or sheet: a host's or session's name.
  barTitle: {
    fontFamily: typography.serifSemiBoldFamily,
    fontSize: 17,
    lineHeight: 23,
    color: colors.textPrimary
  },
  // Small sans label over a block of settings rows.
  groupLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs
  }
} as const satisfies Record<string, TextStyle>
