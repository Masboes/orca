import { StyleSheet } from 'react-native'
import { colors, shape, spacing, type } from './mobile-theme'

// Android 16 (M3 Expressive) grouped list: each row is its own tile, 2dp apart. The group clips the outer
// corners to 20dp; each tile keeps 4dp inner corners, so the gaps read as seams, not as separate cards.
export const SEGMENT_OUTER_RADIUS = shape.largeIncreased

export const segmentedListStyles = StyleSheet.create({
  // Settings pages sit one tone down, so the tiles read as raised paper.
  page: { backgroundColor: colors.surfaceContainer },
  group: {
    borderRadius: SEGMENT_OUTER_RADIUS,
    overflow: 'hidden',
    gap: 2
  },
  groupSpacer: { marginTop: spacing.lg },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: shape.extraSmall,
    backgroundColor: colors.surface
  },
  // On a sheet (surfaceContainerLow) the tile needs one more step of lift.
  itemOnSheet: { backgroundColor: colors.surfaceContainerLowest },
  itemPressed: { backgroundColor: colors.surfaceContainerHigh },
  label: { flex: 1, ...type.bodyLarge, color: colors.onSurface },
  hint: { ...type.bodyMedium, color: colors.onSurfaceVariant },
  // M3 list subheader: title small in the primary role, aligned with the tile text.
  subheader: {
    ...type.titleSmall,
    color: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm
  }
})

// Settings screen chrome: an M3 medium top app bar (back button, then a headline-size title) over the
// grouped tiles. Screens whose rows predate the tiles keep one surface per group and 2dp page-tone seams.
export const settingsChromeStyles = StyleSheet.create({
  topRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.xl
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginLeft: -spacing.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  heading: {
    ...type.headlineMedium,
    color: colors.onSurface,
    paddingHorizontal: spacing.xs
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: SEGMENT_OUTER_RADIUS,
    overflow: 'hidden'
  },
  separator: { height: 2, backgroundColor: colors.surfaceContainer },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg
  },
  subheader: {
    ...type.titleSmall,
    color: colors.primary,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs
  },
  rowLabel: { ...type.bodyLarge, color: colors.onSurface },
  rowSublabel: { ...type.bodyMedium, color: colors.onSurfaceVariant, marginTop: 2 },
  // M3 Expressive connected button group: 36dp pills 2dp apart; the choice is filled in the primary role.
  segments: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  segment: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md + 2,
    borderRadius: shape.small,
    backgroundColor: colors.surfaceContainerHigh
  },
  segmentOn: { backgroundColor: colors.primary, borderRadius: 18 },
  segmentText: { ...type.labelLarge, color: colors.onSurfaceVariant },
  segmentTextOn: { color: colors.onPrimary }
})
