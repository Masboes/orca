import { StyleSheet } from 'react-native'
import { colors, spacing } from './mobile-theme'
import { segmented, shape, typeScale } from './material-expressive-tokens'

// Settings screens as Android 16 Settings draws them: a surfaceContainer page,
// sections as surfaceBright cards with 20 dp outer corners, and rows split by a
// 2 dp gap in the page color instead of a line.
export const SETTINGS_PAGE = colors.surfaceContainer

export const materialSettingsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SETTINGS_PAGE,
    paddingHorizontal: spacing.lg
  },
  // Medium top app bar: a 48 dp back button, then the title in headlineSmall.
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    marginLeft: -spacing.sm,
    marginBottom: spacing.sm
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: shape.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs
  },
  heading: {
    ...typeScale.headlineSmall,
    color: colors.onSurface
  },
  // Category label above a card: titleSmall in primary, as Android Settings does.
  groupHeading: {
    ...typeScale.titleSmall,
    color: colors.primary,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.lg
  },
  section: {
    backgroundColor: colors.bgBase,
    borderRadius: segmented.outer,
    overflow: 'hidden'
  },
  // Wraps on narrow phones: a trailing choice group drops below its label
  // instead of squeezing the label into a thin column.
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    alignContent: 'center',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
    minHeight: 60,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg
  },
  rowPressed: {
    backgroundColor: colors.surfaceContainerHigh
  },
  rowContent: { flex: 1, minWidth: 120 },
  rowLabel: {
    ...typeScale.bodyLarge,
    letterSpacing: 0.2,
    color: colors.onSurface
  },
  // A label that sits straight in a row (no text column) and pushes the trailing control right.
  rowLabelFill: {
    ...typeScale.bodyLarge,
    flex: 1,
    letterSpacing: 0.2,
    color: colors.onSurface
  },
  rowSublabel: {
    ...typeScale.bodyMedium,
    color: colors.onSurfaceVariant,
    marginTop: 2
  },
  separator: {
    height: segmented.gap,
    backgroundColor: SETTINGS_PAGE
  },
  // Choice rows as M3 segmented choices: outlined pills, the selected one
  // filled with secondaryContainer and squared off a little (the selection
  // shape morph). Tone, not a dark fill, marks the choice.
  segments: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2
  },
  segment: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: shape.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant
  },
  segmentOn: {
    backgroundColor: colors.secondaryContainer,
    borderColor: colors.secondaryContainer,
    borderRadius: shape.medium
  },
  segmentText: {
    ...typeScale.labelLarge,
    color: colors.onSurfaceVariant
  },
  segmentTextOn: {
    color: colors.onSecondaryContainer,
    fontWeight: '700'
  }
})
