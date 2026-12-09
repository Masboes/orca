import { StyleSheet } from 'react-native'
import { createStoredPreference } from '../storage/stored-preference'

// Off by default. On: the session's bottom row (chip and keys) is gone and the terminal gets its rows back.
// A tap in the terminal's bottom fifth toggles it.
const bottomBarHidden = createStoredPreference(
  'orca:session-bottom-bar-hidden',
  false,
  (raw) => raw === 'true'
)
export const useSessionBottomBarHidden = bottomBarHidden.use
export const setSessionBottomBarHidden = bottomBarHidden.set
export const loadSessionBottomBarHidden = bottomBarHidden.load

export const sessionBottomBarStyles = StyleSheet.create({
  // Collapsed, not unmounted: the row holds the hidden field that captures live typing.
  hiddenBar: { height: 0, paddingVertical: 0, borderTopWidth: 0, overflow: 'hidden' }
})
