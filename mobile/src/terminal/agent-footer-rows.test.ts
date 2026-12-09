import { describe, expect, it, vi } from 'vitest'

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => undefined }
}))

import {
  AGENT_FOOTER_ROWS,
  desiredHiddenFooterRows,
  withHiddenFooterRows
} from './agent-footer-rows'

describe('agent footer rows', () => {
  const on = { enabled: true, phoneMode: true, altScreen: true, liveAgent: true }

  it('hides the footer only for a live agent in the alternate screen at phone size', () => {
    expect(desiredHiddenFooterRows(on)).toBe(AGENT_FOOTER_ROWS)
    expect(desiredHiddenFooterRows({ ...on, enabled: false })).toBe(0)
    expect(desiredHiddenFooterRows({ ...on, phoneMode: false })).toBe(0)
    expect(desiredHiddenFooterRows({ ...on, altScreen: false })).toBe(0)
    expect(desiredHiddenFooterRows({ ...on, liveAgent: false })).toBe(0)
  })

  it('adds the hidden rows to the requested size only', () => {
    expect(withHiddenFooterRows({ cols: 80, rows: 40 }, 2)).toEqual({ cols: 80, rows: 42 })
    const base = { cols: 80, rows: 40 }
    expect(withHiddenFooterRows(base, 0)).toBe(base)
  })
})
