import { StyleSheet } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'

export const hostScreenPrimaryStyles = StyleSheet.create({
  // Inset-grouped: the list's cards sit one step forward from this ground.
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg
  },
  // No bar and no rule: the large title and the toolbar sit on the same ground as the list.
  topChrome: {
    backgroundColor: colors.groupedBg
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.sm
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center'
  },
  largeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg + spacing.xs,
    paddingBottom: spacing.sm
  },
  largeTitleRowEmbedded: {
    paddingHorizontal: spacing.md
  },
  sidebarCollapseButton: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.button,
    marginLeft: spacing.xs
  },
  hostIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    // StatusDot carries its own 8 dp trailing margin.
    gap: 2,
    minWidth: 0,
    marginRight: spacing.md
  },
  hostNameText: {
    flex: 1,
    fontSize: typography.largeTitleSize,
    lineHeight: typography.largeTitleSize + 6,
    fontWeight: '700',
    letterSpacing: -0.5,
    color: colors.textPrimary
  },
  hostNameTextEmbedded: {
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3
  },
  reconnectButton: {
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radii.capsule,
    backgroundColor: colors.groupedCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim
  },
  reconnectButtonText: {
    color: colors.textPrimary,
    fontSize: typography.metaSize,
    fontWeight: '600'
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
    gap: 6
  },
  embeddedToolbar: {
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs
  },
  embeddedToolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm
  },
  embeddedFilterChip: {
    flex: 1,
    minWidth: 0,
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 0
  },
  embeddedModeButton: {
    flex: 1,
    minWidth: 0,
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 0
  },
  // Filter, sort and group as one family of white capsules on the ground; an active filter inks.
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: radii.capsule,
    backgroundColor: colors.groupedCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim
  },
  filterChipActive: {
    borderColor: colors.textSecondary
  },
  filterChipText: {
    fontSize: 13,
    color: colors.textSecondary
  },
  filterChipTextActive: {
    color: colors.textPrimary
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    minWidth: 0,
    gap: 5,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: radii.capsule,
    backgroundColor: colors.groupedCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim
  },
  sortLabel: {
    flexShrink: 1,
    minWidth: 0,
    fontSize: 13,
    color: colors.textSecondary
  },
  toolbarSpacer: {
    flex: 1
  },
  floatingWorkspaceHeaderButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs
  },
  // The sidebar's icon actions share one capsule, the way a glass toolbar groups its items.
  embeddedIconGroup: {
    gap: 0,
    height: 36,
    padding: 2,
    borderRadius: radii.capsule,
    backgroundColor: colors.groupedCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim
  },
  embeddedToolbarIconButton: {
    flex: 1,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.capsule
  },
  toolbarIconDisabled: {
    opacity: 0.6
  },
  searchToggle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center'
  },
  searchBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: typography.bodySize
  }
})
