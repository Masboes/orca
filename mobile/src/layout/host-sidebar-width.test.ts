import { describe, expect, it } from 'vitest'
import { clampSidebarToWindow } from './host-sidebar-width'

describe('clampSidebarToWindow', () => {
  it('shrinks for a narrow window without losing the preferred width', () => {
    const preferred = 340
    expect(clampSidebarToWindow(preferred, 412)).toBe(200)
    expect(clampSidebarToWindow(preferred, 900)).toBe(340)
  })

  it('keeps the detail pane at its minimum width', () => {
    expect(clampSidebarToWindow(560, 800)).toBe(480)
  })
})
