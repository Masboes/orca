import { useEffect, type RefObject } from 'react'
import type { View } from 'react-native'
import type { PadGlassCircle } from '../../terminal/terminal-webview-contract'
import { PAD, PAD_KEY_CIRCLES } from './floating-dictation-pad-styles'

/** Reports where the pad's keys are on screen (window coordinates), or null while they are not shown. */
export function usePadGlassGeometry(
  padRef: RefObject<View | null>,
  centre: { x: number; y: number },
  glassVisible: boolean,
  onGlassGeometry: ((circles: PadGlassCircle[] | null) => void) | undefined
): void {
  useEffect(() => {
    if (!onGlassGeometry) {
      return
    }
    if (!glassVisible) {
      onGlassGeometry(null)
      return
    }
    let stale = false
    const frame = requestAnimationFrame(() => {
      padRef.current?.measureInWindow((x, y) => {
        if (stale) {
          return
        }
        const middle = PAD.size / 2
        onGlassGeometry(
          PAD_KEY_CIRCLES.map((key) => ({
            x: x + middle + key.dx,
            y: y + middle + key.dy,
            r: key.r
          }))
        )
      })
    })
    return () => {
      stale = true
      cancelAnimationFrame(frame)
    }
  }, [centre.x, centre.y, glassVisible, onGlassGeometry])
  useEffect(() => () => onGlassGeometry?.(null), [onGlassGeometry])
}
