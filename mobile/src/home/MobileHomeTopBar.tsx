import { Settings } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'
import { GlassCircleButton } from '../theme/glass-circle-button'
import { OrcaLogo } from '../components/OrcaLogo'
import { colors, spacing, typography } from '../theme/mobile-theme'

export function MobileHomeTopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.brandLockup}>
        <View style={styles.logoMark}>
          <OrcaLogo size={18} />
        </View>
        <Text style={styles.brandName}>Boezer AI Dev</Text>
      </View>
      <GlassCircleButton onPress={onOpenSettings} accessibilityLabel="Settings">
        <Settings size={19} color={colors.textPrimary} strokeWidth={1.8} />
      </GlassCircleButton>
    </View>
  )
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md
  },
  brandLockup: { flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  logoMark: { marginRight: spacing.sm },
  brandName: { color: colors.textPrimary, fontSize: typography.headlineSize, fontWeight: '600' }
})
