import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PAD_WORDS,
  cleanPadWordText,
  padWordSlotAt,
  padWordTitle,
  parsePadWords
} from './pad-words'

describe('padWordSlotAt', () => {
  it('picks nothing near the mic, so letting go there cancels', () => {
    expect(padWordSlotAt(0, 0)).toBeNull()
    expect(padWordSlotAt(15, -15)).toBeNull()
    expect(padWordSlotAt(0, -30)).toBeNull()
  })

  it('maps the eight directions to the key slots in pad order', () => {
    const r = 60
    expect(padWordSlotAt(-r, -r)).toBe(0)
    expect(padWordSlotAt(0, -r)).toBe(1)
    expect(padWordSlotAt(r, -r)).toBe(2)
    expect(padWordSlotAt(-r, 0)).toBe(3)
    expect(padWordSlotAt(r, 0)).toBe(4)
    expect(padWordSlotAt(-r, r)).toBe(5)
    expect(padWordSlotAt(0, r)).toBe(6)
    expect(padWordSlotAt(r, r)).toBe(7)
  })

  it('snaps a slightly crooked slide to the nearest key', () => {
    expect(padWordSlotAt(60, -15)).toBe(4)
    expect(padWordSlotAt(10, -60)).toBe(1)
  })
})

describe('parsePadWords', () => {
  it('reads back what it stores', () => {
    expect(parsePadWords(JSON.stringify(DEFAULT_PAD_WORDS))).toEqual(DEFAULT_PAD_WORDS)
  })

  it('rejects a wrong slot count, bad entries and broken JSON', () => {
    expect(parsePadWords(JSON.stringify(DEFAULT_PAD_WORDS.slice(1)))).toBeUndefined()
    const bad = [...DEFAULT_PAD_WORDS.slice(1), { text: 1, send: true }]
    expect(parsePadWords(JSON.stringify(bad))).toBeUndefined()
    expect(parsePadWords('{')).toBeUndefined()
  })
})

describe('cleanPadWordText', () => {
  it('keeps a word on one line, so only Send can press Enter', () => {
    expect(cleanPadWordText('git push\n')).toBe('git push ')
    expect(cleanPadWordText('a\r\nb')).toBe('a b')
  })
})

describe('padWordTitle', () => {
  it('uses the title, else the start of the text', () => {
    expect(padWordTitle({ title: 'ADHD', text: 'short answers please', send: true })).toBe('ADHD')
    expect(padWordTitle({ title: ' ', text: 'yes', send: true })).toBe('yes')
    expect(padWordTitle({ title: '', text: 'commit and push', send: true })).toBe('commit an…')
  })

  it('reads words stored before titles existed', () => {
    const old = DEFAULT_PAD_WORDS.map(({ text, send }) => ({ text, send }))
    expect(parsePadWords(JSON.stringify(old))?.[1]).toEqual({ title: '', text: 'yes', send: true })
  })
})
