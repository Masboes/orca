import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ChevronLeft, X } from 'lucide-react-native'
import { GlassCircleButton } from '../theme/glass-circle-button'
import { colors, spacing, typography } from '../theme/mobile-theme'

/**
 * The bar of a tool page (files, source control, tasks): a round glass Back (or Close) button, the page's name
 * with an optional line under it, and round glass actions on the right.
 */
export function CompactNavBar({
  title,
  subtitle,
  onBack,
  backLabel,
  close = false,
  leading,
  trailing
}: {
  title: string
  subtitle?: string | null
  onBack?: () => void
  backLabel?: string
  /** An X instead of the chevron, for a panel that closes rather than goes back. */
  close?: boolean
  /** Sits between the Back button and the title (a status dot). */
  leading?: ReactNode
  trailing?: ReactNode
}) {
  return (
    <View style={styles.bar}>
      {onBack ? (
        <GlassCircleButton
          onPress={onBack}
          accessibilityLabel={backLabel ?? (close ? 'Close' : 'Back')}
        >
          {close ? (
            <X size={20} color={colors.textPrimary} strokeWidth={2} />
          ) : (
            <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2} />
          )}
        </GlassCircleButton>
      ) : null}
      <View style={styles.titleBlock}>
        <View style={styles.titleRow}>
          {leading}
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        </View>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs
  },
  titleBlock: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: {
    flexShrink: 1,
    fontSize: typography.headlineSize + 1,
    fontWeight: '600',
    color: colors.textPrimary
  },
  subtitle: { fontSize: typography.captionSize, color: colors.textMuted, marginTop: 1 },
  trailing: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm }
})
