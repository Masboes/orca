import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold'
import { useFonts } from 'expo-font'
import { Settings } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { OrcaLogo } from '../components/OrcaLogo'
import { colors, spacing, typography } from '../theme/mobile-theme'

export function MobileHomeTopBar({ onOpenSettings }: { onOpenSettings: () => void }) {
  // The first screen mounts before the root layout's fonts resolve; Android keeps the fallback face's
  // width and clips the serif. A new key once Lora is in makes the brand measure again.
  const [serifLoaded] = useFonts({ Lora_600SemiBold })
  return (
    <View style={styles.topBar}>
      <View style={styles.brandLockup}>
        <View style={styles.logoMark}>
          <OrcaLogo size={18} />
        </View>
        <Text key={serifLoaded ? 'serif' : 'fallback'} style={styles.brandName}>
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
  brandLockup: { flexDirection: 'row', alignItems: 'center', minWidth: 0 },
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
