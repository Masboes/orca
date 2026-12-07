import { describe, expect, it, vi } from 'vitest'

vi.mock('@orca/expo-two-way-audio', () => ({ addExpoTwoWayAudioEventListener: vi.fn() }))

import { createAdaptiveVoiceLevel } from './use-dictation-input-level'

describe('createAdaptiveVoiceLevel', () => {
  it('uses the full range for a quiet voice once it has heard it', () => {
    const adapt = createAdaptiveVoiceLevel()
    // A quiet room (~0.02) and soft speech peaking near 0.2 on the raw curve.
    for (let i = 0; i < 50; i++) {
      adapt(0.02)
      adapt(0.2)
    }
    expect(adapt(0.02)).toBeLessThan(0.1)
    expect(adapt(0.2)).toBeGreaterThan(0.9)
    expect(adapt(0.11)).toBeGreaterThan(0.5)
  })

  it('stays within 0..1 for any input', () => {
    const adapt = createAdaptiveVoiceLevel()
    for (const raw of [0, 1, 0.5, -1, 2, 0.3]) {
      const value = adapt(raw)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1)
    }
  })
})
