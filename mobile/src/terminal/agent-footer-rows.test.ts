import { describe, expect, it, vi } from 'vitest'

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: async () => null, setItem: async () => undefined }
}))

import {
  AGENT_FOOTER_ROWS,
  desiredHiddenFooterRows,
  FooterRefitGuard,
  footerWaitHolds,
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

describe('footerWaitHolds', () => {
  const stale = { cursorY: 0, contentBottomRow: 0, rows: 44, altScreen: true, agentFooter: true }
  const wait = { metrics: stale, until: 2000 }
  const fresh = (agentFooter: boolean) => ({ ...stale, cursorY: 3, agentFooter })

  it('holds through stale and footer-less reports while the screen settles', () => {
    expect(footerWaitHolds({ liveAgent: true, metrics: stale, wait, now: 100 })).toBe(true)
    expect(footerWaitHolds({ liveAgent: true, metrics: fresh(false), wait, now: 100 })).toBe(true)
    expect(footerWaitHolds({ liveAgent: true, metrics: undefined, wait, now: 100 })).toBe(true)
  })

  it('ends once a fresh report shows the footer, the time is up, or the title is no longer Claude', () => {
    expect(footerWaitHolds({ liveAgent: true, metrics: fresh(true), wait, now: 100 })).toBe(false)
    expect(footerWaitHolds({ liveAgent: true, metrics: fresh(false), wait, now: 2000 })).toBe(false)
    expect(footerWaitHolds({ liveAgent: false, metrics: stale, wait, now: 100 })).toBe(false)
  })
})
