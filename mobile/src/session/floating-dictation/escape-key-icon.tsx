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
        d="M14 6.5a7.5 7.5 0 1 1-7.5 7.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13 13L3.5 3.5M3.5 9V3.5H9"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
