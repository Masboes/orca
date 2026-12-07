import { Image } from 'react-native'

type Props = {
  size?: number
  /** Ignored: the Boezer AI mark is a full-colour image. Kept so upstream callers still compile. */
  color?: string
}

// Boezer AI fork: the brand mark replaces Orca's monochrome glyph everywhere the app draws its logo.
const BOEZER_LOGO = require('../../../assets/boezer-logo.png')

export function OrcaLogo({ size = 24 }: Props) {
  return (
    <Image
      source={BOEZER_LOGO}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  )
}
