import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => new Map<string, string>())
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => void store.set(key, value)
  }
}))

import { addDictationTalkTime, currentMonth, parseTalkTime } from './dictation-talk-time'

describe('dictation talk time', () => {
  beforeEach(() => store.clear())

  it('adds recordings per source and keeps concurrent additions', async () => {
    await Promise.all([
      addDictationTalkTime('openai', 10),
      addDictationTalkTime('openai', 5),
      addDictationTalkTime('elevenlabs', 2)
    ])
    const saved = parseTalkTime(store.get('orca:dictation-talk-time') ?? null, currentMonth())
    expect(saved.seconds).toEqual({ elevenlabs: 2, openai: 15, desktop: 0 })
  })

  it('starts each month from zero and ignores damaged records', () => {
    const old = JSON.stringify({ month: '2026-11', seconds: { openai: 99 } })
    expect(parseTalkTime(old, '2026-12').seconds.openai).toBe(0)
    expect(parseTalkTime('{nope', '2026-12').seconds.openai).toBe(0)
  })
})
