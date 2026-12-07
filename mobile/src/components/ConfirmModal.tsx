import { View, Text, Pressable, StyleSheet } from 'react-native'
import { colors, shape, spacing, type } from '../theme/mobile-theme'
import { BottomDrawer } from './BottomDrawer'

type Props = {
  visible: boolean
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel
}: Props) {
  return (
    <BottomDrawer visible={visible} onClose={onCancel}>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
      <View style={styles.buttons}>
        <Pressable
          style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.pressed]}
          onPress={onCancel}
        >
          <Text style={styles.cancelText}>{cancelLabel}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            destructive ? styles.destructiveButton : styles.confirmButton,
            pressed && styles.pressed
          ]}
          onPress={() => {
            onConfirm()
            onCancel()
          }}
        >
          <Text style={destructive ? styles.destructiveText : styles.confirmText}>
            {confirmLabel}
          </Text>
        </Pressable>
      </View>
    </BottomDrawer>
  )
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.lg
  },
  title: {
    ...type.titleLarge,
    color: colors.onSurface
  },
  message: {
    ...type.bodyMedium,
    color: colors.onSurfaceVariant,
    marginTop: spacing.sm
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm
  },
  // M3 buttons: 40dp pills. Cancel is tonal; confirm is filled in the primary role.
  button: {
    flex: 1,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelButton: {
    backgroundColor: colors.secondaryContainer
  },
  confirmButton: {
    backgroundColor: colors.primary
  },
  destructiveButton: {
    backgroundColor: colors.statusRed
  },
  pressed: {
    opacity: 0.88,
    borderRadius: shape.medium
  },
  cancelText: {
    ...type.labelLarge,
    color: colors.onSecondaryContainer
  },
  confirmText: {
    ...type.labelLarge,
    color: colors.onPrimary
  },
  destructiveText: {
    ...type.labelLarge,
    color: '#fff'
  }
})
