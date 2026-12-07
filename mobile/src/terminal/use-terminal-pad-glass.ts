import { useEffect, useRef, type RefObject } from 'react'
import type { View } from 'react-native'
import type { PadGlassCircle } from './terminal-webview-contract'
import type { TerminalWebViewCommand } from './terminal-webview-messages'

/**
 * Sends the dictation pad's key circles to the terminal page, which draws frosting under them. The pad reports
 * window coordinates; the page needs them relative to this WebView, so they are re-mapped whenever the circles
 * change or the pane moves without a layout pass (`measureKey`, e.g. the keyboard lift).
 */
export function useTerminalPadGlass(
  postMessage: (message: TerminalWebViewCommand) => void,
  frameRef: RefObject<View | null>,
  circles: readonly PadGlassCircle[] | null,
  measureKey: number
): void {
  const circlesKey = circles ? JSON.stringify(circles) : ''
  // Only clears what was drawn, so a terminal that never showed glass gets no extra message.
  const drawnRef = useRef(false)
  useEffect(() => {
    if (!circles || circles.length === 0) {
      if (drawnRef.current) {
        drawnRef.current = false
        postMessage({ type: 'set-pad-glass', circles: null })
      }
      return
    }
    let stale = false
    const frame = requestAnimationFrame(() => {
      frameRef.current?.measureInWindow((x, y) => {
        if (!stale) {
          drawnRef.current = true
          postMessage({
            type: 'set-pad-glass',
            circles: circles.map((c) => ({ x: c.x - x, y: c.y - y, r: c.r }))
          })
        }
      })
    })
    return () => {
      stale = true
      cancelAnimationFrame(frame)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- circlesKey stands for the circles' content
  }, [postMessage, frameRef, circlesKey, measureKey])
}
