import { useEffect } from 'react'
import { AppState, Platform } from 'react-native'
import * as NavigationBar from 'expo-navigation-bar'

/**
 * Full screen also hides Android's gesture line. A swipe up from the bottom edge still works: the bar shows for
 * a moment and hides again. Android can show it after the app was in the background, so it is applied again then.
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
