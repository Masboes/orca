import { ChevronDown, ChevronUp } from 'lucide-react-native'
import { Pressable, StyleSheet } from 'react-native'
import { createStoredPreference } from '../storage/stored-preference'
import { triggerSelection } from '../platform/haptics'
import { colors, radii, spacing } from '../theme/mobile-theme'
import { mobileSessionCommandInputStyles } from './mobile-session-command-input-styles'

// Off by default. On: the session's bottom row (chip and keys) is gone and the terminal gets its rows back.
const bottomBarHidden = createStoredPreference(
  'orca:session-bottom-bar-hidden',
  false,
  (raw) => raw === 'true'
)
export const useSessionBottomBarHidden = bottomBarHidden.use
export const setSessionBottomBarHidden = bottomBarHidden.set
export const loadSessionBottomBarHidden = bottomBarHidden.load

function toggle(hidden: boolean): void {
  triggerSelection()
  void setSessionBottomBarHidden(hidden).catch(() => {})
}

/** Last key of the bottom row. While hidden the row only shows over the keyboard; this key pins it back. */
export function BottomBarToggleKey({ hidden }: { hidden: boolean }) {
  const Icon = hidden ? ChevronUp : ChevronDown
  return (
    <Pressable
      style={({ pressed }) => [
        mobileSessionCommandInputStyles.accessoryKey,
        mobileSessionCommandInputStyles.rowButton,
        styles.toggleKey,
        pressed && mobileSessionCommandInputStyles.accessoryKeyPressed
      ]}
      onPress={() => toggle(!hidden)}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={hidden ? 'Keep the bottom bar shown' : 'Hide the bottom bar'}
    >
      <Icon size={15} color={colors.textSecondary} strokeWidth={2} />
    </Pressable>
  )
}

/** Floats just above the dock's right end while the row is hidden; brings the row back. */
export function ShowBottomBarButton({ bottom }: { bottom: number }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.showButton,
        { bottom: bottom + spacing.xs },
        pressed && styles.showButtonPressed
      ]}
      onPress={() => toggle(false)}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Show the bottom bar"
    >
      <ChevronUp size={14} color={colors.textSecondary} strokeWidth={2} />
    </Pressable>
  )
}

export const sessionBottomBarStyles = StyleSheet.create({
  // Collapsed, not unmounted: the row holds the hidden field that captures live typing.
  hiddenBar: { height: 0, paddingVertical: 0, borderTopWidth: 0, overflow: 'hidden' }
})

const styles = StyleSheet.create({
  toggleKey: { marginRight: spacing.sm },
  showButton: {
    position: 'absolute',
    right: spacing.sm,
    width: 30,
    height: 30,
    borderRadius: radii.button,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgPanel,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    opacity: 0.85
  },
  showButtonPressed: { backgroundColor: colors.borderSubtle }
})
