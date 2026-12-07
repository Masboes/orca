import { Pressable, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Plus } from 'lucide-react-native'
import { GlassSpecular } from '../theme/glass-surface'
import { colors, depth, spacing } from '../theme/mobile-theme'

// Diameter of the phone "new workspace" floating action button. Exported so the
// worktree list can reserve matching bottom padding and keep the last row tappable.
export const FAB_SIZE = 48

type NewWorkspaceFabProps = {
  onPress: () => void
  disabled?: boolean
}

// Phone-only floating "+" for creating a workspace. Absolutely positioned so it
// never intercepts list row taps, and lifted above the home indicator.
export function NewWorkspaceFab({ onPress, disabled }: NewWorkspaceFabProps): React.JSX.Element {
  const insets = useSafeAreaInsets()
  return (
    <Pressable
      style={({ pressed }) => [
        styles.fab,
        { bottom: spacing.xl + insets.bottom },
        pressed && styles.fabPressed,
        disabled && styles.fabDisabled
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="New workspace"
      hitSlop={8}
    >
      <Plus size={24} color={colors.bgBase} strokeWidth={2.2} />
      <GlassSpecular radius={FAB_SIZE / 2} strength={0.35} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: spacing.lg,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    // The one tinted glass control on the screen: a solid monochrome fill marks the primary action
    // (STYLEGUIDE: color is for state), with the same wide warm lift as the rest of the glass.
    backgroundColor: colors.surfaceBright,
    boxShadow: depth.float
  },
  // Glass lifts toward the finger.
  fabPressed: {
    transform: [{ scale: 1.06 }]
  },
  fabDisabled: {
    opacity: 0.5
  }
})
