import Svg, { Path } from 'react-native-svg'

/**
 * The escape key symbol (⎋, ISO 9995-7): a broken circle with an arrow leaving it to the upper left. Not in the
 * icon set, so drawn here in its line style (24 grid, round caps) to sit beside the lucide keys.
 */
export function EscapeKeyIcon({
  size = 22,
  color,
  strokeWidth = 2.2
}: {
  size?: number
  color: string
  strokeWidth?: number
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10.5 4.7a8 8 0 1 1-5.8 5.8"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M11.5 11.5L4 4M4 9V4h5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
