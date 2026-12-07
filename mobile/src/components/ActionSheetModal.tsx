import { useRef, type ReactNode } from 'react'
import { ActivityIndicator, View, Text, Pressable, StyleSheet } from 'react-native'
import { Edit3, Trash2, type LucideIcon } from 'lucide-react-native'
import { colors, spacing } from '../theme/mobile-theme'
import { segmentCorners, segmented, typeScale } from '../theme/material-expressive-tokens'
import { BottomDrawer } from './BottomDrawer'

export type ActionSheetAction = {
  label: string
  icon?: LucideIcon
  renderIcon?: () => ReactNode
  destructive?: boolean
  disabled?: boolean
  hint?: string
  loading?: boolean
  skipAutoClose?: boolean
  closeBeforePress?: boolean
  onPress: () => void
}

type Props = {
  visible: boolean
  title?: string
  message?: string
  actions: ActionSheetAction[]
  onClose: () => void
}

function iconForAction(label: string, destructive?: boolean, icon?: LucideIcon): LucideIcon {
  if (icon) {
    return icon
  }
  if (destructive || /delete|remove/i.test(label)) {
    return Trash2
  }
  return Edit3
}

type ContentProps = {
  title?: string
  message?: string
  actions: ActionSheetAction[]
  onClose?: () => void
}

export function ActionSheetContent({ title, message, actions, onClose }: ContentProps) {
  return (
    <>
      {(title || message) && (
        <View style={styles.header}>
          {title ? (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}
        </View>
      )}

      <View style={styles.actionGroup}>
        {actions.map((action, i) => {
          const Icon = iconForAction(action.label, action.destructive, action.icon)
          const customIcon = action.renderIcon?.()
          return (
            <View key={action.label}>
              <Pressable
                style={({ pressed }) => [
                  styles.action,
                  segmentCorners(i, actions.length),
                  action.disabled && styles.actionDisabled,
                  pressed && !action.disabled && !action.loading && styles.actionPressed
                ]}
                disabled={action.disabled || action.loading}
                onPress={() => {
                  action.onPress()
                  if (!action.skipAutoClose && onClose) {
                    onClose()
                  }
                }}
              >
                {customIcon ?? (
                  <Icon
                    size={20}
                    strokeWidth={1.9}
                    color={action.destructive ? colors.statusRed : colors.textSecondary}
                  />
                )}
                <View style={styles.actionTextBlock}>
                  <Text
                    style={[
                      styles.actionText,
                      action.destructive && styles.actionTextDestructive,
                      action.disabled && styles.actionTextDisabled
                    ]}
                  >
                    {action.label}
                  </Text>
                  {action.hint ? <Text style={styles.actionHint}>{action.hint}</Text> : null}
                </View>
                {action.loading ? (
                  <ActivityIndicator size="small" color={colors.textSecondary} />
                ) : null}
              </Pressable>
            </View>
          )
        })}
      </View>
    </>
  )
}

export function ActionSheetModal({ visible, title, message, actions, onClose }: Props) {
  const pendingActionRef = useRef<(() => void) | null>(null)
  const sequencedActions = actions.map((action) =>
    action.closeBeforePress
      ? {
          ...action,
          onPress: () => {
            pendingActionRef.current = action.onPress
          }
        }
      : action
  )

  return (
    <BottomDrawer
      visible={visible}
      onClose={onClose}
      onAfterClose={() => {
        // Why: iOS cannot present a second native modal until the action
        // sheet's native window has fully unmounted.
        const pendingAction = pendingActionRef.current
        pendingActionRef.current = null
        pendingAction?.()
      }}
      dragContentToDismiss
    >
      <ActionSheetContent
        title={title}
        message={message}
        actions={sequencedActions}
        onClose={onClose}
      />
    </BottomDrawer>
  )
}

// An M3 Expressive segmented list: each action is its own tile, 2 dp apart,
// with large outer corners on the group and small corners at the joins.
const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.md
  },
  title: {
    ...typeScale.titleSmall,
    color: colors.onSurfaceVariant
  },
  message: {
    ...typeScale.bodySmall,
    color: colors.onSurfaceVariant,
    marginTop: 2
  },
  actionGroup: {
    gap: segmented.gap
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    minHeight: 56,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surfaceContainerLowest
  },
  actionDisabled: {
    opacity: 0.38
  },
  actionPressed: {
    backgroundColor: colors.surfaceContainerHigh
  },
  actionTextBlock: {
    flex: 1,
    minWidth: 0
  },
  actionText: {
    ...typeScale.bodyLarge,
    letterSpacing: 0.2,
    color: colors.onSurface
  },
  actionTextDisabled: {
    color: colors.onSurfaceVariant
  },
  actionTextDestructive: {
    color: colors.statusRed
  },
  actionHint: {
    ...typeScale.bodyMedium,
    color: colors.onSurfaceVariant
  }
})
