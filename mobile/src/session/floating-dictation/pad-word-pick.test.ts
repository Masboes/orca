import { describe, expect, it, vi } from 'vitest'

vi.mock('../../platform/haptics', () => ({ triggerSelection: vi.fn() }))

const { createPadWordPick } = await import('./pad-word-pick')

// The mic's measured box: centre at (130, 130) in page coordinates.
const measure = (
  cb: (x: number, y: number, w: number, h: number, px: number, py: number) => void
) => cb(0, 0, 60, 60, 100, 100)

describe('createPadWordPick', () => {
  it('cancels when the finger lifts on the mic, even after an off-centre press', () => {
    const pick = createPadWordPick(() => {})
    pick.press({ x: 105, y: 130 }, measure, 'term-1')
    pick.start({ x: 80, y: 130 })
    expect(pick.finish({ x: 135, y: 130 })).toBeNull()
    // Still on the mic's edge (radius 30).
    pick.press({ x: 130, y: 130 }, measure, 'term-1')
    pick.start({ x: 130, y: 60 })
    expect(pick.finish({ x: 130, y: 101 })).toBeNull()
  })

  it('picks from where the finger lifts, not the last move', () => {
    const pick = createPadWordPick(() => {})
    pick.press({ x: 130, y: 130 }, measure, 'term-1')
    pick.start({ x: 190, y: 130 })
    expect(pick.finish({ x: 130, y: 70 })).toEqual({ slot: 1, handle: 'term-1' })
  })

  it('shows the pointed slot while sliding and nothing after', () => {
    const show = vi.fn()
    const pick = createPadWordPick(show)
    pick.press({ x: 130, y: 130 }, measure, 'term-1')
    pick.start({ x: 70, y: 70 })
    pick.move({ x: 190, y: 190 })
    pick.finish()
    expect(show.mock.calls.map(([slot]) => slot)).toEqual([0, 7, undefined])
  })
})
