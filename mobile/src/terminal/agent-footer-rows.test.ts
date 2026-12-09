import { describe, expect, it, vi } from 'vitest'

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => undefined }
}))

import {
  AGENT_FOOTER_ROWS,
  desiredHiddenFooterRows,
  FooterRefitGuard,
  withHiddenFooterRows
} from './agent-footer-rows'

describe('agent footer rows', () => {
  const on = { enabled: true, phoneMode: true, agentFooter: true, liveAgent: true }

  it("hides the footer only when Claude's footer is on the last row at phone size", () => {
    expect(desiredHiddenFooterRows(on)).toBe(AGENT_FOOTER_ROWS)
    expect(desiredHiddenFooterRows({ ...on, enabled: false })).toBe(0)
    expect(desiredHiddenFooterRows({ ...on, phoneMode: false })).toBe(0)
    expect(desiredHiddenFooterRows({ ...on, agentFooter: false })).toBe(0)
    expect(desiredHiddenFooterRows({ ...on, liveAgent: false })).toBe(0)
  })

  it('stops a terminal that flips its footer too often, for a minute', () => {
    let now = 0
    const guard = new FooterRefitGuard(() => now)
    for (let flip = 0; flip < 4; flip++) {
      expect(guard.allow('t')).toBe(true)
    }
    expect(guard.allow('t')).toBe(false)
    expect(guard.blocked('t')).toBe(true)
    expect(guard.blocked('other')).toBe(false)
    now = 61_000
    expect(guard.blocked('t')).toBe(false)
  })

  it('adds the hidden rows to the requested size only', () => {
    expect(withHiddenFooterRows({ cols: 80, rows: 40 }, 2)).toEqual({ cols: 80, rows: 42 })
    const base = { cols: 80, rows: 40 }
    expect(withHiddenFooterRows(base, 0)).toBe(base)
  })

  it('never asks for more rows than the host accepts', () => {
    expect(withHiddenFooterRows({ cols: 80, rows: 119 }, 2)).toEqual({ cols: 80, rows: 120 })
    const full = { cols: 80, rows: 120 }
    expect(withHiddenFooterRows(full, 2)).toBe(full)
  })
})
