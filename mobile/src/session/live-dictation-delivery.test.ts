import { beforeEach, describe, expect, it, vi } from 'vitest'

const clipboard = vi.hoisted(() => ({ text: null as string | null }))
const autoSend = vi.hoisted(() => ({ on: false }))
vi.mock('../dictation/dictation-auto-send', () => ({
  isDictationAutoSendEnabled: () => autoSend.on
}))

vi.mock('expo-clipboard', () => ({
  setStringAsync: async (text: string) => {
    clipboard.text = text
  }
}))

import { deliverLiveDictation } from './live-dictation-delivery'

function delivery(overrides: { handle?: string | null; flushed?: boolean; sent?: boolean }) {
  const notify = vi.fn()
  const send = vi.fn(async () => overrides.sent ?? true)
  const flushPendingInput = vi.fn(async () => overrides.flushed ?? true)
  return {
    notify,
    send,
    flushPendingInput,
    run: () =>
      deliverLiveDictation({
        text: 'draai de tests',
        handle: overrides.handle === undefined ? 'term-1' : overrides.handle,
        flushPendingInput,
        send,
        notify
      })
  }
}

describe('live dictation delivery', () => {
  beforeEach(() => {
    clipboard.text = null
    autoSend.on = false
  })

  it('drops a transcript discarded while earlier input was still flushing', async () => {
    const { discardLiveDictationsAfter, liveDictationDeliveriesStarted } =
      await import('./live-dictation-delivery')
    const before = liveDictationDeliveriesStarted()
    const d = delivery({})
    d.flushPendingInput.mockImplementationOnce(async () => {
      discardLiveDictationsAfter(before)
      return true
    })
    await d.run()
    expect(d.send).not.toHaveBeenCalled()
    expect(clipboard.text).toBeNull()
    expect(d.notify).toHaveBeenCalledWith('Dictation discarded', false)
  })

  it('discarding a newer recording keeps an older transcript that is still waiting', async () => {
    const { discardLiveDictationsAfter, liveDictationDeliveriesStarted } =
      await import('./live-dictation-delivery')
    let releaseOlder: () => void = () => {}
    const older = delivery({})
    older.flushPendingInput.mockImplementationOnce(
      () => new Promise<boolean>((resolve) => (releaseOlder = () => resolve(true)))
    )
    const a = older.run()
    const newerStarted = liveDictationDeliveriesStarted()
    const newer = delivery({})
    const b = newer.run()
    discardLiveDictationsAfter(newerStarted)
    await new Promise((resolve) => setTimeout(resolve, 0))
    releaseOlder()
    await Promise.all([a, b])
    expect(older.send).toHaveBeenCalled()
    expect(newer.flushPendingInput).not.toHaveBeenCalled()
    expect(newer.send).not.toHaveBeenCalled()
  })

  it('delivers one transcript completely before the next one starts', async () => {
    autoSend.on = true
    const order: string[] = []
    let releaseFirst: () => void = () => {}
    const first = delivery({})
    first.send.mockImplementationOnce(
      () =>
        new Promise<boolean>((resolve) => {
          order.push('first:start')
          releaseFirst = () => {
            order.push('first:done')
            resolve(true)
          }
        })
    )
    const second = delivery({})
    second.send.mockImplementationOnce(async () => {
      order.push('second:start')
      return true
    })
    const a = first.run()
    const b = second.run()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(order).toEqual(['first:start'])
    releaseFirst()
    await Promise.all([a, b])
    expect(order).toEqual(['first:start', 'first:done', 'second:start'])
  })

  it('tells listeners after this delivery left the in-flight count', async () => {
    const { onLiveDictationDelivered, isLiveDictationDeliveryInFlight } =
      await import('./live-dictation-delivery')
    const seen: boolean[] = []
    const off = onLiveDictationDelivered(() => seen.push(isLiveDictationDeliveryInFlight()))
    await delivery({}).run()
    off()
    expect(seen).toEqual([false])
  })

  it('asks the host for text plus Enter as one action only when "Send after dictation" is on', async () => {
    const off = delivery({})
    await off.run()
    expect(off.send).toHaveBeenCalledWith('term-1', 'draai de tests', false)
    autoSend.on = true
    const on = delivery({})
    await on.run()
    expect(on.send).toHaveBeenCalledWith('term-1', 'draai de tests', true)
    expect(on.notify).toHaveBeenCalledWith('Dictation sent', false)
  })

  it('types the transcript into the terminal', async () => {
    const d = delivery({})
    await d.run()
    expect(d.send).toHaveBeenCalledWith('term-1', 'draai de tests', false)
    expect(d.notify).toHaveBeenCalledWith('Dictation inserted', false)
    expect(clipboard.text).toBeNull()
  })

  it.each([
    ['no terminal', { handle: null }, 'Not sent'],
    ['pending input could not flush', { flushed: false }, 'Not sent'],
    ['the terminal refused the text', { sent: false }, 'Not confirmed']
  ] as const)(
    'keeps the transcript on the clipboard when %s',
    async (_case, overrides, verdict) => {
      const d = delivery(overrides)
      await d.run()
      expect(clipboard.text).toBe('draai de tests')
      expect(d.notify).toHaveBeenCalledWith(`${verdict}: dictation copied to the clipboard`, true)
    }
  )
})
