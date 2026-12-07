import { StyleSheet } from 'react-native'
import { colors, spacing } from './mobile-theme'
import { shape, typeScale } from './material-expressive-tokens'

// The M3 small top app bar for pushed screens (files, source control,
// history): 64 dp on the page's own surface, no rule underneath, a 48 dp back
// button and a titleLarge title with an optional one-line subtitle.
export const materialTopAppBarStyles = StyleSheet.create({
  header: {
    backgroundColor: colors.bgBase
  },
  topBar: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingLeft: spacing.xs,
    paddingRight: spacing.sm
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: shape.full,
    alignItems: 'center',
    justifyContent: 'center'
  },
  backButtonPressed: {
    backgroundColor: colors.pressedLayer
  },
  // A trailing action in the bar (refresh, more).
  actionButton: {
    width: 48,
    height: 48,
    borderRadius: shape.full,
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleBlock: {
    flex: 1,
    minWidth: 0
  },
  title: {
    ...typeScale.titleLarge,
    color: colors.onSurface
  },
  meta: {
    ...typeScale.bodyMedium,
    color: colors.onSurfaceVariant
  }
})
