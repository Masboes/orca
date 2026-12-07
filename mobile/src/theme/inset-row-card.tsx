import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { colors, radii, spacing } from './mobile-theme'

// Rows of a virtualized list drawn as one inset card: each row paints its own slice of the card,
// so the list keeps recycling rows instead of wrapping a whole section in one view.

/** One row's slice of an inset card: rounded at the top for the first row, at the bottom for the last. */
export function InsetRowCard({
  first,
  last,
  compact,
  children
}: {
  first: boolean
  last: boolean
  /** Narrow sidebars: a smaller side margin and radius. */
  compact: boolean
  children: ReactNode
}) {
  return (
    <View
      style={[
        styles.card,
        compact && styles.cardCompact,
        first && (compact ? styles.firstCompact : styles.first),
        last && (compact ? styles.lastCompact : styles.last)
      ]}
    >
      {children}
    </View>
  )
}

/** The hairline between two rows of an inset card, drawn on the card's own fill. */
export function InsetRowCardSeparator({ compact }: { compact: boolean }) {
  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={[styles.separator, compact && styles.separatorCompact]} />
    </View>
  )
}

const COMPACT_RADIUS = radii.control + 2

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.groupedCard,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim,
    overflow: 'hidden'
  },
  cardCompact: {
    marginHorizontal: spacing.sm
  },
  first: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card
  },
  firstCompact: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopLeftRadius: COMPACT_RADIUS,
    borderTopRightRadius: COMPACT_RADIUS
  },
  last: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: radii.card,
    borderBottomRightRadius: radii.card
  },
  lastCompact: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomLeftRadius: COMPACT_RADIUS,
    borderBottomRightRadius: COMPACT_RADIUS
  },
  // Inset past the row's status column, so the hairline starts under the name.
  separator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderSubtle,
    marginLeft: spacing.lg + 28
  },
  separatorCompact: {
    marginLeft: spacing.md + 28
  }
})
