import AsyncStorage from '@react-native-async-storage/async-storage'

// The pad's centre as fractions of the window, kept separately for the folded and unfolded screen.
export type PadPosition = { x: number; y: number }
export type PadLayoutKey = 'narrow' | 'wide'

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

/** Keeps the whole pad on screen: its centre stays at least half the pad's size from every edge. */
export function clampPadCentre(
  centre: { x: number; y: number },
  window: { width: number; height: number },
  padSize: number,
  insets: { top: number; bottom: number }
): { x: number; y: number } {
  const half = padSize / 2 + 4
  return {
    x: Math.min(window.width - half, Math.max(half, centre.x)),
    y: Math.min(window.height - insets.bottom - half, Math.max(insets.top + half, centre.y))
  }
}
