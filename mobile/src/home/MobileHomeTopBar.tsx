import { Settings } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { OrcaLogo } from '../components/OrcaLogo'
import { colors, spacing, typography } from '../theme/mobile-theme'

export function MobileHomeTopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  return (
    <View style={styles.topBar}>
      <View style={styles.brandLockup}>
        <View style={styles.logoMark}>
          <OrcaLogo size={18} />
        </View>
        <Text style={styles.brandName} numberOfLines={1}>
          Boezer AI Dev
        </Text>
      </View>
      <Pressable
        style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
        onPress={onOpenSettings}
      >
        <Settings size={18} color={colors.textSecondary} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.lg,
    // The 44 dp button carries its own air; this keeps its glyph on the content edge.
    paddingRight: spacing.lg - 13,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm
  },
  // The name fills the free width instead of shrink-wrapping: the first screen is measured before Lora
  // loads, and Android keeps that narrower fallback width, which pushed "Dev" off the line.
  brandLockup: { flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0 },
  logoMark: { marginRight: spacing.sm },
  brandName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontFamily: typography.serifSemiBoldFamily
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconButtonPressed: { backgroundColor: colors.bgRaised }
})
