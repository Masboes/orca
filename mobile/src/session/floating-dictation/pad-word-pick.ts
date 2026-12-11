import { triggerSelection } from '../../platform/haptics'
import { padWordSlotAt } from './pad-words'

/** One slide from the mic: which word slot it points at. `show` gets undefined when no slide is shown. */
export function createPadWordPick(show: (slot: number | null | undefined) => void) {
  let picking = false
  let slot: number | null = null
  const point = (dx: number, dy: number) => {
    const next = padWordSlotAt(dx, dy)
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
    start(dx: number, dy: number) {
      picking = true
      slot = null
      point(dx, dy)
    },
    move(dx: number, dy: number) {
      if (picking) {
        point(dx, dy)
      }
    },
    /** Ends the slide; the slot it ended on, or null to cancel. */
    finish(): number | null {
      const ended = picking ? slot : null
      picking = false
      slot = null
      show(undefined)
      return ended
    }
  }
}
