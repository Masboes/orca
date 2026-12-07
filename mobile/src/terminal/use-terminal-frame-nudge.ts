import { useCallback, useRef, useState } from 'react'

// Android's WebView can stop producing frames (requestAnimationFrame stalls, e.g. after a resume) while its
// JavaScript keeps running: new output sits in xterm undrawn until a touch makes Android redraw the view. The
// page reports a missed frame; this changes the native view by a hair (an invisible opacity step), which
// invalidates it like a touch does and restarts the frame clock.
const NUDGE_GAP_MS = 1500

export function useTerminalFrameNudge(): {
  nudgeStyle: { opacity: number }
  onFrameStall: () => void
} {
  const [nudged, setNudged] = useState(false)
  const lastRef = useRef(0)
  const onFrameStall = useCallback(() => {
    const now = Date.now()
    if (now - lastRef.current < NUDGE_GAP_MS) {
      return
    }
    lastRef.current = now
    setNudged((value) => !value)
  }, [])
  return { nudgeStyle: { opacity: nudged ? 0.999 : 1 }, onFrameStall }
}
