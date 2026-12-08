import { StyleSheet } from 'react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { shape, typeScale } from '../theme/material-expressive-tokens'

export const hostScreenPrimaryStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bgBase
  },
  // M3 top app bar: the same surface as the list, no rule underneath.
  topChrome: {
    backgroundColor: colors.bgBase
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingTop: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.lg
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: shape.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs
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
    minWidth: 0,
    marginRight: spacing.md
  },
  hostNameText: {
    ...typeScale.titleLarge,
    flex: 1,
    fontSize: 20,
    fontWeight: '500',
    color: colors.onSurface
  },
  reconnectButton: {
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.button,
    backgroundColor: colors.bgPanel,
    borderWidth: 1,
    borderColor: colors.borderSubtle
  },
  reconnectButtonText: {
    color: colors.textPrimary,
    fontSize: typography.metaSize,
    fontWeight: '600'
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    gap: spacing.xs + 2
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
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 0
  },
  embeddedModeButton: {
    flex: 1,
    minWidth: 0,
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    paddingVertical: 0
  },
  // M3 filter chip: outlined, 8 dp corners; selected fills secondaryContainer.
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: shape.small,
    borderWidth: 1,
    borderColor: colors.outlineVariant
  },
  filterChipActive: {
    borderColor: colors.secondaryContainer,
    backgroundColor: colors.secondaryContainer
  },
  filterChipText: {
    ...typeScale.labelLarge,
    color: colors.onSurfaceVariant
  },
  filterChipTextActive: {
    color: colors.onSecondaryContainer
  },
  // Sort and group pickers: outlined assist chips beside the Filter chip.
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 1,
    minWidth: 0,
    gap: spacing.xs,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: shape.small,
    borderWidth: 1,
    borderColor: colors.outlineVariant
  },
  sortLabel: {
    ...typeScale.labelLarge,
    flexShrink: 1,
    minWidth: 0,
    color: colors.onSurfaceVariant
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
  embeddedToolbarIconButton: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: shape.full
  },
  toolbarIconDisabled: {
    opacity: 0.6
  },
  // 40 dp M3 icon buttons in the toolbar.
  searchToggle: {
    width: 36,
    height: 40,
    borderRadius: shape.full,
    alignItems: 'center',
    justifyContent: 'center'
  },
  searchBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bgBase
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
