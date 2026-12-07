import { useEffect } from 'react'
import { AppState, Platform } from 'react-native'
import * as NavigationBar from 'expo-navigation-bar'

/**
 * Full screen also hides Android's gesture line; a swipe up from the bottom edge still works. Android can show the
 * line again (after the app was in the background), so it is hidden again whenever the app becomes active.
 */
export function useFullscreenNavigationBar(fullscreen: boolean): void {
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return
    }
    const apply = () => {
      void NavigationBar.setVisibilityAsync(fullscreen ? 'hidden' : 'visible').catch(() => {})
    }
    apply()
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        apply()
      }
    })
    return () => sub.remove()
  }, [fullscreen])
}
