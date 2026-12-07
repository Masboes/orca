import { Terminal } from '@xterm/headless'
import { describe, expect, it } from 'vitest'

function rows(term: Terminal): string[] {
  const buffer = term.buffer.active
  return Array.from({ length: term.rows }, (_, i) => buffer.getLine(i)?.translateToString(true))
}

// Why the terminal page runs size changes after xterm's write loop (runSizeChange): xterm calls a write
// callback before it moves past the chunk, and resize() flushes the write buffer, so the chunk is parsed twice.
// A canary (root @xterm/headless, so root deps must be installed): if it fails after an upgrade, check the
// browser build mobile ships (@xterm/xterm) before removing the deferral.
describe('xterm resize inside a write callback', () => {
  it('parses the chunk again', async () => {
    const term = new Terminal({ cols: 20, rows: 5, allowProposedApi: true })
    term.write('line A\r\n', () => term.resize(20, 6))
    await new Promise<void>((resolve) => term.write('line B\r\n', resolve))
    expect(rows(term).slice(0, 3)).toEqual(['line A', 'line A', 'line B'])
  })

  it('parses it once when the resize waits for a microtask', async () => {
    const term = new Terminal({ cols: 20, rows: 5, allowProposedApi: true })
    term.write('line A\r\n', () => queueMicrotask(() => term.resize(20, 6)))
    await new Promise<void>((resolve) => term.write('line B\r\n', resolve))
    expect(term.rows).toBe(6)
    expect(rows(term).slice(0, 3)).toEqual(['line A', 'line B', ''])
  })
})
