import { useWindowDimensions } from 'react-native'
import { spacing } from '../theme/mobile-theme'
import { useResponsiveLayout } from './responsive-layout'

/** Side padding that holds settings content to the app's reading width on an unfolded screen. */
export function useSettingsGutter(): { paddingHorizontal: number } {
  const { width } = useWindowDimensions()
  const { contentMaxWidth } = useResponsiveLayout()
  return { paddingHorizontal: Math.max(spacing.lg, (width - contentMaxWidth) / 2) }
}
