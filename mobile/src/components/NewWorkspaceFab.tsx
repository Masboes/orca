import { Pressable, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Plus } from 'lucide-react-native'
import { colors, shape, spacing } from '../theme/mobile-theme'

// Diameter of the phone "new workspace" floating action button. Exported so the
// worktree list can reserve matching bottom padding and keep the last row tappable.
export const FAB_SIZE = 56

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
        { bottom: spacing.lg + insets.bottom },
        pressed && styles.fabPressed,
        disabled && styles.fabDisabled
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel="New workspace"
      hitSlop={8}
    >
      <Plus size={24} color={colors.onPrimaryContainer} strokeWidth={2.25} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // M3 FAB: 56dp, 16dp corners, primaryContainer. A soft two-layer shadow lifts it without a dark halo.
  fab: {
    position: 'absolute',
    right: spacing.lg,
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: shape.large,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryContainer,
    boxShadow: '0 1px 3px rgba(29,27,24,0.10), 0 4px 8px 3px rgba(29,27,24,0.06)'
  },
  // Expressive press: the corners round further while the tone deepens.
  fabPressed: {
    borderRadius: shape.extraLarge,
    backgroundColor: colors.outlineVariant
  },
  fabDisabled: {
    opacity: 0.38
  }
})
