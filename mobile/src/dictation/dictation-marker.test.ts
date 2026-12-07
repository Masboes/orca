import { describe, expect, it, vi } from 'vitest'

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => undefined }
}))

import { markDictatedText } from './dictation-marker'

describe('markDictatedText', () => {
  it('puts the marker in front of a transcript when on', () => {
    expect(markDictatedText('draai de tests', true, true)).toBe('[dictated] draai de tests')
  })

  it('leaves the text alone when off or empty', () => {
    expect(markDictatedText('draai de tests', true, false)).toBe('draai de tests')
    expect(markDictatedText('  ', true, true)).toBe('  ')
  })

  it('is on by default', () => {
    expect(markDictatedText('hoi', true)).toBe('[dictated] hoi')
  })

  it('never marks shell input or slash commands, which it would break', () => {
    expect(markDictatedText('git status', false, true)).toBe('git status')
    expect(markDictatedText('/clear', true, true)).toBe('/clear')
  })
})
