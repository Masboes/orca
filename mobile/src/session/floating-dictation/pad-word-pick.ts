import { triggerSelection } from '../../platform/haptics'
import { padWordSlotAt } from './pad-words'

type Point = { x: number; y: number }
type Measure = (
  callback: (
    x: number,
    y: number,
    width: number,
    height: number,
    pageX: number,
    pageY: number
  ) => void
) => void

/** One slide from the mic: which word slot it points at. `show` gets undefined when no slide is shown. */
export function createPadWordPick(show: (slot: number | null | undefined) => void) {
  let picking = false
  let slot: number | null = null
  let handle: string | null = null
  // The mic's centre in page coordinates; the touch-down point until the measure answers.
  let centre: Point = { x: 0, y: 0 }
  const slotAt = (at: Point) => padWordSlotAt(at.x - centre.x, at.y - centre.y)
  const point = (at: Point) => {
    // From the mic's centre, not from touch-down: an off-centre press must still cancel on the mic.
    const next = slotAt(at)
    if (next !== slot) {
      slot = next
      if (next !== null) {
        triggerSelection()
      }
    }
    show(slot)
  }
  return {
    isPicking: () => picking,
    /** On touch-down on the mic; a slide types only into the terminal shown at this moment. */
    press(at: Point, measure: Measure | undefined, terminal: string | null) {
      centre = at
      handle = terminal
      measure?.((_x, _y, width, height, pageX, pageY) => {
        centre = { x: pageX + width / 2, y: pageY + height / 2 }
      })
    },
    start(at: Point) {
      picking = true
      slot = null
      point(at)
    },
    move(at: Point) {
      if (picking) {
        point(at)
      }
    },
    /** Ends the slide where the finger lifted; the slot and terminal, or null to cancel. */
    finish(at?: Point): { slot: number; handle: string | null } | null {
      const lifted = picking && at ? slotAt(at) : slot
      const ended = picking && lifted !== null ? { slot: lifted, handle } : null
      picking = false
      slot = null
      show(undefined)
      return ended
    }
  }
}
