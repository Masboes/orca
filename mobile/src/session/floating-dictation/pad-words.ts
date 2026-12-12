import { createStoredPreference } from '../../storage/stored-preference'

/** What the pad types when the thumb slides from the mic to its key. `title` is the short label on the key
 *  (empty: the start of `text`); `send` presses Enter after the text. */
export type PadWord = { readonly title: string; readonly text: string; readonly send: boolean }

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

// From his own short replies to Claude, grouped by meaning (Dec 2026, both accounts): the most common intents.
// Openers he finishes himself (Slack + a name) and risky actions (merge and deploy) do not press Enter.
export const DEFAULT_PAD_WORDS: readonly PadWord[] = [
  { title: 'Status', text: 'status', send: true },
  { title: 'Yes', text: 'yes', send: true },
  { title: 'Yes all', text: 'yes to all', send: true },
  { title: 'Slack', text: 'check slack ', send: false },
  { title: 'Next', text: "what's next? anything we can pick up?", send: true },
  { title: 'Done', text: 'done', send: true },
  { title: 'Simpler', text: 'shorter and simpler, adhd friendly', send: true },
  { title: 'Ship', text: 'merge and deploy', send: false }
]

export const PAD_WORD_MAX_LENGTH = 200
export const PAD_WORD_TITLE_MAX_LENGTH = 12
const TITLE_FROM_TEXT_LENGTH = 10

/** The label on the key: the title, else the start of the text. */
export function padWordTitle(word: PadWord): string {
  const title = word.title.trim()
  if (title) {
    return title
  }
  const text = word.text.trim()
  return text.length > TITLE_FROM_TEXT_LENGTH
    ? `${text.slice(0, TITLE_FROM_TEXT_LENGTH - 1)}…`
    : text
}

export function cleanPadWordTitle(title: string): string {
  return title.replace(/[\r\n]+/g, ' ').slice(0, PAD_WORD_TITLE_MAX_LENGTH)
}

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
      // Words stored before titles existed have none: their key shows the start of the text.
      const title = typeof word?.title === 'string' ? cleanPadWordTitle(word.title) : ''
      return typeof word?.text === 'string' && typeof word.send === 'boolean'
        ? { title, text: cleanPadWordText(word.text), send: word.send }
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
