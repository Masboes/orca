import { Switch, type SwitchProps } from 'react-native'
import { colors } from '../theme/mobile-theme'

/** The app's one switch: a paper thumb on an ink track when on, on a warm grey track when off. */
export function PaperSwitch(props: Omit<SwitchProps, 'trackColor' | 'thumbColor'>) {
  return (
    <Switch
      trackColor={{ false: colors.controlTrack, true: colors.textPrimary }}
      thumbColor={colors.surfaceElevated}
      ios_backgroundColor={colors.controlTrack}
      {...props}
    />
  )
}
