// A sideways swipe on the sidebar switches to the neighbouring server. The header owns the switch (it knows
// how to replace the page and close a session first); the sidebar carousel only reports the target. Keyed
// by server: an older server page can stay mounted, and its header must not take the swipe.
type SwitchHandler = (targetHostId: string) => void
const handlers = new Map<string, SwitchHandler>()

export function setServerSwitchHandler(hostId: string, next: SwitchHandler): () => void {
  handlers.set(hostId, next)
  return () => {
    if (handlers.get(hostId) === next) {
      handlers.delete(hostId)
    }
  }
}

export function switchServerFrom(hostId: string, targetHostId: string): boolean {
  const handler = handlers.get(hostId)
  handler?.(targetHostId)
  return handler !== undefined
}

// Strict: only a clearly sideways move claims the touch, so a vertical scroll that drifts never switches.
const CLAIM_DX = 24
const SIDEWAYS_RATIO = 2.5
// Android's back gesture owns the screen edges.
const EDGE_ZONE = 32

/** Whether a move (gesture state before the grant) is a sideways swipe the sidebar should take. */
export function isServerSwipe(
  g: { moveX: number; dx: number; dy: number },
  windowWidth: number
): boolean {
  // x0 is only set at the grant; before it, the start is where the finger is minus how far it moved.
  const startX = g.moveX - g.dx
  return (
    startX > EDGE_ZONE &&
    startX < windowWidth - EDGE_ZONE &&
    Math.abs(g.dx) > CLAIM_DX &&
    Math.abs(g.dx) > SIDEWAYS_RATIO * Math.abs(g.dy)
  )
}

/** Past a third of the sidebar, or a quick flick, the swipe completes. */
export function swipeCompletes(dx: number, vx: number, width: number): boolean {
  return Math.abs(dx) > width / 3 || (Math.abs(vx) > 0.5 && Math.abs(dx) > CLAIM_DX * 2)
}
