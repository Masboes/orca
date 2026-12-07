import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useRef, useSyncExternalStore } from 'react'

// How long you talked this month, per place the audio went. Starts over each calendar month.
const KEY = 'orca:dictation-talk-time'
export const TALK_TIME_SOURCES = ['elevenlabs', 'openai', 'desktop'] as const
export type TalkTimeSource = (typeof TALK_TIME_SOURCES)[number]
export type TalkTime = { month: string; seconds: Record<TalkTimeSource, number> }

const empty = (month: string): TalkTime => ({
  month,
  seconds: { elevenlabs: 0, openai: 0, desktop: 0 }
})

export function currentMonth(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** A stored record for another month (or a damaged one) counts as zero for this month. */
export function parseTalkTime(raw: string | null, month: string): TalkTime {
  try {
    const value: unknown = raw ? JSON.parse(raw) : null
    if (!value || typeof value !== 'object' || !('month' in value) || value.month !== month) {
      return empty(month)
    }
    const stored =
      'seconds' in value && value.seconds && typeof value.seconds === 'object' ? value.seconds : {}
    const result = empty(month)
    for (const source of TALK_TIME_SOURCES) {
      const seconds = (stored as Record<string, unknown>)[source]
      result.seconds[source] = typeof seconds === 'number' && seconds > 0 ? seconds : 0
    }
    return result
  } catch {
    return empty(month)
  }
}

let state: TalkTime = empty(currentMonth())
let queue: Promise<unknown> = Promise.resolve()
const listeners = new Set<() => void>()

function publish(next: TalkTime): void {
  state = next
  for (const listener of listeners) {
    listener()
  }
}

export function loadDictationTalkTime(): Promise<void> {
  const run = queue.then(async () =>
    publish(parseTalkTime(await AsyncStorage.getItem(KEY), currentMonth()))
  )
  queue = run.catch(() => undefined)
  return queue as Promise<void>
}

/** Adds one recording; runs after earlier ones and starts from the stored record, so none is lost. */
export function addDictationTalkTime(source: TalkTimeSource, seconds: number): Promise<void> {
  const run = queue.then(async () => {
    const next = parseTalkTime(await AsyncStorage.getItem(KEY), currentMonth())
    next.seconds[source] += seconds
    await AsyncStorage.setItem(KEY, JSON.stringify(next))
    publish(next)
  })
  queue = run.catch(() => undefined)
  return run
}

export function useDictationTalkTime(): TalkTime {
  const talkTime = useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    () => state
  )
  // An app left open into a new month shows zero until the first recording of that month.
  const month = currentMonth()
  return talkTime.month === month ? talkTime : empty(month)
}

/** Counts each recording's length, from the moment the mic records until it stops, under `source`. */
export function useDictationTalkTimeTracker(isRecording: boolean, source: TalkTimeSource): void {
  const startedAt = useRef<number | null>(null)
  // The destination is fixed when the recording starts; a settings change mid-recording does not move it.
  const sourceRef = useRef(source)
  const latestSource = useRef(source)
  latestSource.current = source
  useEffect(() => {
    if (isRecording) {
      startedAt.current = Date.now()
      sourceRef.current = latestSource.current
      return
    }
    flush()
  }, [isRecording])
  // Leaving the screen mid-recording ends the capture too; count that time once.
  useEffect(() => () => flush(), [])

  function flush(): void {
    if (startedAt.current === null) {
      return
    }
    // A clock moved backwards must never subtract stored time.
    const seconds = Math.max(0, (Date.now() - startedAt.current) / 1000)
    startedAt.current = null
    void addDictationTalkTime(sourceRef.current, seconds).catch(() => undefined)
  }
}
