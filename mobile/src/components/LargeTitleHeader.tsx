import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { ChevronLeft } from 'lucide-react-native'
import { GlassCircleButton } from '../theme/glass-circle-button'
import { insetGroupedStyles } from '../theme/inset-grouped-styles'
import { colors } from '../theme/mobile-theme'

/** The top of a settings-like page: a round glass Back button, then the page's name as a large title. */
export function LargeTitleHeader({
  title,
  onBack,
  trailing
}: {
  title: string
  onBack: () => void
  trailing?: ReactNode
}) {
  return (
    <View style={insetGroupedStyles.readable}>
      <View style={insetGroupedStyles.navRow}>
        <GlassCircleButton onPress={onBack} accessibilityLabel="Back">
          <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2} />
        </GlassCircleButton>
        {trailing}
      </View>
      <Text style={insetGroupedStyles.largeTitle} numberOfLines={2} accessibilityRole="header">
        {title}
      </Text>
    </View>
  )
}
