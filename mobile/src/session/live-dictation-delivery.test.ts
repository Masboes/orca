import { beforeEach, describe, expect, it, vi } from 'vitest'

const clipboard = vi.hoisted(() => ({ text: null as string | null }))
vi.mock('expo-clipboard', () => ({
  setStringAsync: async (text: string) => {
    clipboard.text = text
  }
}))

import { deliverLiveDictation } from './live-dictation-delivery'

function delivery(overrides: { handle?: string | null; flushed?: boolean; sent?: boolean }) {
  const notify = vi.fn()
  const send = vi.fn(async () => overrides.sent ?? true)
  return {
    notify,
    send,
    run: () =>
      deliverLiveDictation({
        text: 'draai de tests',
        handle: overrides.handle === undefined ? 'term-1' : overrides.handle,
        flushPendingInput: async () => overrides.flushed ?? true,
        send,
        notify
      })
  }
}

describe('live dictation delivery', () => {
  beforeEach(() => {
    clipboard.text = null
  })

  it('types the transcript into the terminal', async () => {
    const d = delivery({})
    await d.run()
    expect(d.send).toHaveBeenCalledWith('term-1', 'draai de tests')
    expect(d.notify).toHaveBeenCalledWith('Dictation inserted', false)
    expect(clipboard.text).toBeNull()
  })

  it.each([
    ['no terminal', { handle: null }],
    ['pending input could not flush', { flushed: false }],
    ['the terminal refused the text', { sent: false }]
  ])('keeps the transcript on the clipboard when %s', async (_case, overrides) => {
    const d = delivery(overrides)
    await d.run()
    expect(clipboard.text).toBe('draai de tests')
    expect(d.notify).toHaveBeenCalledWith('Not sent: dictation copied to the clipboard', true)
  })
})
