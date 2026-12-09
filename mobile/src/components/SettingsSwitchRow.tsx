import type { ComponentType } from 'react'
import { StyleSheet, Switch, Text, View } from 'react-native'
import { colors, spacing, typography } from '../theme/mobile-theme'

type Props = {
  icon: ComponentType<{ size?: number; color?: string }>
  label: string
  value: boolean
  onValueChange: (next: boolean) => void
  accessibilityLabel: string
  disabled?: boolean
}

/** One Settings row: icon, label and a switch. */
export function SettingsSwitchRow({ icon: Icon, label, ...toggle }: Props) {
  return (
    <View style={styles.row}>
      <Icon size={16} color={colors.textSecondary} />
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        {...toggle}
        trackColor={{ false: colors.bgRaised, true: colors.textSecondary }}
        thumbColor={colors.textPrimary}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2
  },
  rowLabel: { flex: 1, fontSize: typography.bodySize, fontWeight: '500', color: colors.textPrimary }
})
