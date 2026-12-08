import { StyleSheet } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { typeScale } from '../theme/material-expressive-tokens'

// Styles for the hub's segmented control and the branch-card PR chip. Split from
// mobile-source-control-styles.ts so neither file crosses the line limit.
export const hubStyles = StyleSheet.create({
  // Full-width tab bar under the hub header. Edge-to-edge, no inset track and no
  // inner padding — segments share height evenly so the control doesn't float in a
  // pill frame with gaps above/below the active cell.
  // M3 primary tabs: on the page surface over a hairline, a 3 dp primary
  // indicator under the active label.
  segments: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
    backgroundColor: colors.bgBase,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant
  },
  segment: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    // Reserved so active underline doesn't change layout height.
    borderBottomWidth: 3,
    borderBottomColor: 'transparent'
  },
  segmentActive: {
    borderBottomColor: colors.primary
  },
  segmentPressed: {
    opacity: 0.7
  },
  segmentText: {
    ...typeScale.titleSmall,
    color: colors.onSurfaceVariant
  },
  segmentTextActive: {
    color: colors.primary
  },
  // The PR chip sits below the count row inside the branch card, separated by a
  // hairline so it reads as a distinct, tappable status line.
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderSubtle
  },
  chipPressed: {
    opacity: 0.7
  },
  chipIcon: {
    width: 18,
    alignItems: 'center'
  },
  chipNumber: {
    color: colors.textPrimary,
    fontSize: typography.bodySize,
    fontWeight: '700'
  },
  statePill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radii.button,
    borderWidth: StyleSheet.hairlineWidth
  },
  statePillText: {
    fontSize: typography.metaSize,
    fontWeight: '700'
  },
  rollup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  rollupText: {
    fontSize: typography.metaSize,
    fontWeight: '600'
  },
  comment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  commentText: {
    color: colors.textSecondary,
    fontSize: typography.metaSize,
    fontWeight: '600'
  },
  // Pushes the chevron to the trailing edge without a fixed-width spacer.
  chipSpacer: {
    flex: 1,
    minWidth: spacing.sm
  },
  chipCreateText: {
    color: colors.accentBlue,
    fontSize: typography.bodySize,
    fontWeight: '600'
  },
  chipMutedText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: typography.metaSize
  },
  // Wraps the Changes-only controls (commit-failure/error notice, create-PR entry,
  // bulk Stage/Unstage row) that used to live inside the summary card, now that the
  // card is shared across segments and holds only branch status.
  changesControls: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs
  },
  // Fills the remaining space below the header/segments/card so each segment's
  // scroll view (SectionList / PR sidebar / history list) expands and scrolls.
  tabBody: {
    flex: 1
  },
  // Keep a previously-visited segment mounted (scroll + fetch state) without
  // participating in layout while another segment is active.
  tabBodyHidden: {
    display: 'none'
  }
})
