import { createStoredPreference } from '../../storage/stored-preference'

/** A word the pad types when the thumb slides from the mic to its key; `send` presses Enter after it. */
export type PadWord = { readonly text: string; readonly send: boolean }

export const PAD_WORD_SLOT_COUNT = 8
// Slot order matches PAD_KEY_CIRCLES: top row left to right, then left, right, then the bottom row.
export const PAD_WORD_SLOT_NAMES = [
  'Top left',
  'Up',
  'Top right',
  'Left',
  'Right',
  'Bottom left',
  'Down',
  'Bottom right'
] as const

export const DEFAULT_PAD_WORDS: readonly PadWord[] = [
  { text: '1', send: false },
  { text: 'yes', send: true },
  { text: '2', send: false },
  { text: 'go on', send: true },
  { text: 'thanks', send: true },
  { text: '3', send: false },
  { text: 'no', send: true },
  { text: 'commit and push', send: true }
]

export const PAD_WORD_MAX_LENGTH = 200

// One line only: a pasted line break would press Enter even with Send off.
export function cleanPadWordText(text: string): string {
  return text.replace(/[\r\n]+/g, ' ').slice(0, PAD_WORD_MAX_LENGTH)
}

export function parsePadWords(raw: string): PadWord[] | undefined {
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value) || value.length !== PAD_WORD_SLOT_COUNT) {
      return undefined
    }
    const words = value.map((item: unknown) => {
      const word = item as Partial<PadWord> | null
      return typeof word?.text === 'string' && typeof word.send === 'boolean'
        ? { text: cleanPadWordText(word.text), send: word.send }
        : null
    })
    return words.every((word) => word !== null) ? (words as PadWord[]) : undefined
  } catch {
    return undefined
  }
}

const padWords = createStoredPreference<readonly PadWord[]>(
  'orca:pad-words',
  DEFAULT_PAD_WORDS,
  parsePadWords,
  (words) => JSON.stringify(words)
)
export const usePadWords = padWords.use
export const getPadWords = padWords.get
// An edit waits for the startup read, so it never builds on the defaults and overwrites stored words.
let loaded: Promise<void> | null = null
export function loadPadWords(): Promise<void> {
  loaded ??= padWords.load()
  return loaded
}

let writes: Promise<void> = Promise.resolve()
/** Changes one slot on top of the latest stored words; edits run in turn, so one never undoes another. */
export function updatePadWord(slot: number, change: Partial<PadWord>): Promise<void> {
  const run = writes
    .then(loadPadWords)
    .then(() =>
      padWords.set(padWords.get().map((word, i) => (i === slot ? { ...word, ...change } : word)))
    )
  writes = run.catch(() => undefined)
  return run
}

// Inside this distance from the mic's centre the slide picks nothing, so letting go anywhere on the mic
// (radius 30) cancels.
const PICK_DEAD_ZONE = 34
// Unit direction (x, y) of each slot, in slot order.
const SLOT_DIRECTIONS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1]
] as const

/** The slot a slide of (dx, dy) from the mic points at: the nearest of eight 45° sectors, or null near the mic. */
export function padWordSlotAt(dx: number, dy: number): number | null {
  if (Math.hypot(dx, dy) < PICK_DEAD_ZONE) {
    return null
  }
  const sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4))
  const x = Math.round(Math.cos((sector * Math.PI) / 4))
  const y = Math.round(Math.sin((sector * Math.PI) / 4))
  return SLOT_DIRECTIONS.findIndex(([sx, sy]) => sx === x && sy === y)
}
