import { useEffect } from 'react'
import { AppState, Platform } from 'react-native'
import * as NavigationBar from 'expo-navigation-bar'

/**
 * Full screen (or "Hide gesture line" alone) hides Android's gesture line; a swipe up from the bottom edge still works. Android can show the
 * line again (after the app was in the background), so it is hidden again whenever the app becomes active.
 */
export function useFullscreenNavigationBar(hidden: boolean): void {
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return
    }
    const apply = () => {
      void NavigationBar.setVisibilityAsync(hidden ? 'hidden' : 'visible').catch(() => {})
    }
    apply()
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        apply()
      }
    })
    return () => sub.remove()
  }, [hidden])
}
