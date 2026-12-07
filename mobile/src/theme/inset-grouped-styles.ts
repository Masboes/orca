import { StyleSheet } from 'react-native'
import { colors, depth, radii, spacing, typography } from './mobile-theme'

// The inset-grouped list, the way Settings draws it: a quiet ground, warm-white cards held clear of the
// edges, sentence-case headers, rows of one height, and separators that start at the text.
export const GROUPED_ROW_ICON = 20
const SEGMENT_RADIUS = 9

export const insetGroupedStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.lg
  },
  // On the unfolded screen a settings page keeps a readable width, centred, the way iPad Settings does.
  readable: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center'
  },
  // The bar above the large title: a round back button and, at most, one trailing control.
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginTop: spacing.xs
  },
  largeTitle: {
    fontSize: typography.largeTitleSize,
    lineHeight: typography.largeTitleSize + 6,
    fontWeight: '700',
    letterSpacing: -0.4,
    color: colors.textPrimary,
    paddingHorizontal: spacing.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.lg
  },
  sectionHeader: {
    fontSize: typography.subheadSize,
    fontWeight: '600',
    color: colors.textSecondary,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing.sm
  },
  sectionFooter: {
    fontSize: typography.footnoteSize,
    lineHeight: 18,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm
  },
  card: {
    backgroundColor: colors.groupedCard,
    borderRadius: radii.group,
    overflow: 'hidden'
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg
  },
  rowPressed: {
    backgroundColor: colors.glassPressed
  },
  rowLabel: {
    flex: 1,
    fontSize: typography.rowSize,
    color: colors.textPrimary
  },
  rowHint: {
    fontSize: typography.footnoteSize,
    lineHeight: 18,
    color: colors.textMuted
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: spacing.lg
  },
  // A segmented control on a card: a quiet track, the chosen segment a white pill with a faint lift.
  segmented: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.glassPressed,
    borderRadius: SEGMENT_RADIUS + 2,
    padding: 2
  },
  segment: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: SEGMENT_RADIUS
  },
  segmentActive: {
    backgroundColor: colors.groupedCard,
    boxShadow: depth.low
  },
  segmentText: {
    fontSize: typography.footnoteSize,
    color: colors.textSecondary,
    fontWeight: '500'
  },
  segmentTextActive: { color: colors.textPrimary, fontWeight: '600' },
  // Inside a floating sheet: a title, and a group concentric with the sheet (its radius less the side padding).
  sheetTitle: {
    fontSize: typography.headlineSize + 1,
    fontWeight: '600',
    color: colors.textPrimary
  },
  sheetGroup: {
    backgroundColor: colors.sheetGroupFill,
    borderRadius: radii.sheet - spacing.md,
    overflow: 'hidden'
  },
  sheetRowPressed: {
    backgroundColor: colors.glassSelected
  },
  // For rows that lead with an icon: the line starts where the label does.
  separatorAfterIcon: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginLeft: spacing.lg + GROUPED_ROW_ICON + spacing.md
  }
})
