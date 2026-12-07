import { StyleSheet } from 'react-native'
import { colors, depth, radii, spacing, typography } from './mobile-theme'

const SEGMENT_TRACK_RADIUS = 9
const SEGMENT_PADDING = 2

// The settings-style screen in one place: a recessed ground, a large title under the back
// chevron, and white cards of rows. Plain objects (not StyleSheet.create) so each screen can
// use them as its own rules and keep its local extras.
export const insetGroupedRules = {
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.lg
  },
  // The back chevron on its own line, the title large beneath it.
  topRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: spacing.xs,
    marginBottom: spacing.lg
  },
  // 44 dp target; pulled left so the chevron lines up with the title's first letter.
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.md
  },
  heading: {
    fontSize: typography.largeTitleSize,
    lineHeight: typography.largeTitleSize + 6,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.textPrimary,
    marginLeft: spacing.xs
  },
  // Over a card, aligned with the rows' text.
  groupHeading: {
    fontSize: typography.metaSize,
    fontWeight: '500',
    color: colors.textMuted,
    letterSpacing: 0.3,
    marginBottom: spacing.xs + 2,
    paddingHorizontal: spacing.lg
  },
  section: {
    backgroundColor: colors.groupedCard,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    overflow: 'hidden'
  },
  sectionSpacer: {
    marginTop: spacing.xl
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 50,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg
  },
  rowPressed: {
    backgroundColor: colors.glassPressed
  },
  // Grow, not flex: 1, so a label in an auto-height column keeps its measured height.
  rowLabel: {
    flexGrow: 1,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '400',
    color: colors.textPrimary
  },
  rowSublabel: {
    fontSize: typography.footnoteSize,
    lineHeight: 18,
    color: colors.textMuted,
    marginTop: 2
  },
  // Starts at the row's text, the way grouped lists hairline their rows.
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginLeft: spacing.lg
  },
  // A recessed track with a raised white thumb for the chosen option; the radii nest (track - padding).
  segmented: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceTranslucent,
    borderRadius: SEGMENT_TRACK_RADIUS,
    padding: SEGMENT_PADDING
  },
  segment: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: SEGMENT_TRACK_RADIUS - SEGMENT_PADDING
  },
  segmentActive: {
    backgroundColor: colors.selectionFill,
    boxShadow: depth.low
  },
  segmentText: {
    fontSize: typography.footnoteSize,
    color: colors.textSecondary,
    fontWeight: '500'
  },
  segmentTextActive: {
    color: colors.textPrimary,
    fontWeight: '600'
  }
} as const

// A card of rows inside a sheet (actions, pickers, filters): its radius nests inside the
// sheet's, which is the sheet radius minus the sheet's side padding.
export const sheetCardRules = {
  card: {
    backgroundColor: colors.groupedCard,
    borderRadius: radii.sheet - spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    overflow: 'hidden'
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg
  },
  rowPressed: {
    backgroundColor: colors.glassPressed
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginLeft: spacing.lg
  },
  // The small label over the card, aligned with the rows' text.
  title: {
    fontSize: typography.footnoteSize,
    fontWeight: '500',
    color: colors.textMuted,
    paddingHorizontal: spacing.xs
  }
} as const
