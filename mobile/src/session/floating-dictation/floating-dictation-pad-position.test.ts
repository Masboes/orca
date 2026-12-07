import { describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => new Map<string, string>())
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      store.set(key, value)
    }
  }
}))

import {
  DEFAULT_PAD_POSITION,
  clampPadCentre,
  loadPadPosition,
  savePadPosition
} from './floating-dictation-pad-position'

describe('floating dictation pad position', () => {
  it('keeps the whole pad on screen, clear of the system bars', () => {
    const window = { width: 800, height: 900 }
    const insets = { top: 30, bottom: 20 }
    expect(clampPadCentre({ x: 790, y: 5 }, window, 162, insets)).toEqual({ x: 715, y: 115 })
    expect(clampPadCentre({ x: 400, y: 450 }, window, 162, insets)).toEqual({ x: 400, y: 450 })
  })

  it('remembers a place per screen size, and falls back to the thumb default', async () => {
    await expect(loadPadPosition('wide')).resolves.toEqual(DEFAULT_PAD_POSITION)
    savePadPosition('wide', { x: 0.7, y: 0.3 })
    await Promise.resolve()
    await expect(loadPadPosition('wide')).resolves.toEqual({ x: 0.7, y: 0.3 })
    await expect(loadPadPosition('narrow')).resolves.toEqual(DEFAULT_PAD_POSITION)
    store.set('orca:floating-dictation-pad:narrow', '{"x":"left"}')
    await expect(loadPadPosition('narrow')).resolves.toEqual(DEFAULT_PAD_POSITION)
  })
})
