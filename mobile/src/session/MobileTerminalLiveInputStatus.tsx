import { StyleSheet, Text, View } from 'react-native'
import { colors, typography } from '../theme/mobile-theme'

type MobileTerminalLiveInputStatusProps = {
  readonly isAttaching: boolean
  readonly liveInputText: string
}

// The keyboard half of the live input bar; dictation state lives in the mic panel beside it.
export function MobileTerminalLiveInputStatus({
  isAttaching,
  liveInputText
}: MobileTerminalLiveInputStatusProps) {
  const title = 'Live input'
  const detail = isAttaching ? 'Uploading image to host' : liveInputText || 'Tap to show keyboard'

  return (
    <View style={styles.status}>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.detail} numberOfLines={1} ellipsizeMode="head">
        {detail}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  status: {
    flex: 1,
    gap: 1
  },
  title: {
    color: colors.textPrimary,
    fontSize: typography.metaSize,
    fontWeight: '600'
  },
  detail: {
    color: colors.textSecondary,
    fontSize: typography.metaSize,
    fontFamily: typography.monoFamily
  }
})
