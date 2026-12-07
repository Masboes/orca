import { beforeEach, describe, expect, it, vi } from 'vitest'

const clipboard = vi.hoisted(() => ({ text: null as string | null }))
vi.mock('expo-clipboard', () => ({
  setStringAsync: async (text: string) => {
    clipboard.text = text
  }
}))

import {
  deliverLiveDictation,
  onLiveDictationDelivered,
  requestDictationSubmit
} from './live-dictation-delivery'

function delivery(overrides: { handle?: string | null; flushed?: boolean; sent?: boolean }) {
  const notify = vi.fn()
  const send = vi.fn(async () => overrides.sent ?? true)
  const sendEnter = vi.fn(async () => true)
  return {
    notify,
    send,
    sendEnter,
    run: () =>
      deliverLiveDictation({
        text: 'draai de tests',
        handle: overrides.handle === undefined ? 'term-1' : overrides.handle,
        flushPendingInput: async () => overrides.flushed ?? true,
        send,
        sendEnter,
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

  it('sends Enter after the text, once, to the same terminal when the pad asked for it', async () => {
    requestDictationSubmit('next')
    const d = delivery({})
    await d.run()
    expect(d.sendEnter).toHaveBeenCalledWith('term-1')
    expect(d.send.mock.invocationCallOrder[0]).toBeLessThan(
      d.sendEnter.mock.invocationCallOrder[0]!
    )
    const again = delivery({})
    await again.run()
    expect(again.sendEnter).not.toHaveBeenCalled()
  })

  it("keeps a newer dictation's Enter away from an older delivery still in flight", async () => {
    let finishA: (ok: boolean) => void = () => {}
    const sendA = vi.fn(() => new Promise<boolean>((resolve) => (finishA = resolve)))
    const enterA = vi.fn(async () => true)
    const deliveryA = deliverLiveDictation({
      text: 'older',
      handle: 'term-1',
      flushPendingInput: async () => true,
      send: sendA,
      sendEnter: enterA,
      notify: vi.fn()
    })
    await vi.waitFor(() => expect(sendA).toHaveBeenCalled())
    // Dictation B is still recording when its Enter is pressed; A's text is still on its way.
    requestDictationSubmit('next')
    finishA(true)
    await deliveryA
    expect(enterA).not.toHaveBeenCalled()
    const b = delivery({})
    await b.run()
    expect(b.sendEnter).toHaveBeenCalledTimes(1)
  })

  it('targets nothing with "latest" when no text is in flight, so a later delivery cannot inherit it', async () => {
    expect(requestDictationSubmit('latest')).toBeNull()
    const later = delivery({})
    await later.run()
    expect(later.sendEnter).not.toHaveBeenCalled()
  })

  it('reports a failed Enter so the pad stays open', async () => {
    requestDictationSubmit('next')
    const outcomes: boolean[] = []
    const stop = onLiveDictationDelivered((done) => outcomes.push(done))
    const d = delivery({})
    d.sendEnter.mockResolvedValueOnce(false)
    await d.run()
    stop()
    expect(outcomes).toEqual([false])
    expect(d.notify).toHaveBeenCalledWith('Text inserted, but Enter was not sent', true)
  })

  it('never submits a transcript that could not be typed, and forgets the request', async () => {
    requestDictationSubmit('next')
    const failed = delivery({ sent: false })
    await failed.run()
    expect(failed.sendEnter).not.toHaveBeenCalled()
    const next = delivery({})
    await next.run()
    expect(next.sendEnter).not.toHaveBeenCalled()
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
