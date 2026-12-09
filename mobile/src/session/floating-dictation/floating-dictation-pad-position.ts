import AsyncStorage from '@react-native-async-storage/async-storage'

// The pad's centre as fractions of the window, kept separately for the folded and unfolded screen.
export type PadPosition = { x: number; y: number }
// 'wide-right': the pad floats over the whole screen beside a right-hand sidebar.
export type PadLayoutKey = 'narrow' | 'wide' | 'wide-right'

const KEY_PREFIX = 'orca:floating-dictation-pad:'
// Under the right thumb: about a quarter from the top, close to the right edge (clamped to stay on screen).
export const DEFAULT_PAD_POSITION: PadPosition = { x: 0.88, y: 0.28 }

function isPosition(value: unknown): value is PadPosition {
  return (
    !!value &&
    typeof value === 'object' &&
    'x' in value &&
    'y' in value &&
    typeof value.x === 'number' &&
    typeof value.y === 'number' &&
    Number.isFinite(value.x) &&
    Number.isFinite(value.y)
  )
}

export async function loadPadPosition(layout: PadLayoutKey): Promise<PadPosition> {
  try {
    const raw = await AsyncStorage.getItem(KEY_PREFIX + layout)
    const value: unknown = raw ? JSON.parse(raw) : null
    return isPosition(value) ? value : DEFAULT_PAD_POSITION
  } catch {
    return DEFAULT_PAD_POSITION
  }
}

export function savePadPosition(layout: PadLayoutKey, position: PadPosition): void {
  void AsyncStorage.setItem(KEY_PREFIX + layout, JSON.stringify(position)).catch(() => {})
}

// Room for the timer above the pad, and a margin off the side edges where Android's back gesture starts.
const TIMER_ROOM = 34
const EDGE_GESTURE_MARGIN = 24

/** Keeps the whole pad, timer included, inside its pane and clear of the system bars and edge gestures. */
export function clampPadCentre(
  centre: { x: number; y: number },
  pane: { width: number; height: number },
  padSize: number,
  insets: { top: number; bottom: number }
): { x: number; y: number } {
  const half = padSize / 2
  return {
    x: Math.min(
      pane.width - half - EDGE_GESTURE_MARGIN,
      Math.max(half + EDGE_GESTURE_MARGIN, centre.x)
    ),
    y: Math.min(
      pane.height - insets.bottom - half - 8,
      Math.max(insets.top + TIMER_ROOM + half, centre.y)
    )
  }
}
