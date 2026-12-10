import { describe, expect, it } from 'vitest'
import { readLastSessionByHost } from './last-session-by-host'

describe('readLastSessionByHost', () => {
  it('reads a server map', () => {
    expect(readLastSessionByHost('{"a":"repo::/w","b":"x"}')).toEqual({ a: 'repo::/w', b: 'x' })
  })

  it('drops bad entries and bad payloads', () => {
    expect(readLastSessionByHost('{"a":"","b":3,"c":"ok"}')).toEqual({ c: 'ok' })
    expect(readLastSessionByHost('[1]')).toEqual({})
    expect(readLastSessionByHost('not json')).toEqual({})
    expect(readLastSessionByHost(null)).toEqual({})
  })
})

describe('session restore requests', () => {
  it('waits for a request, keeps it until consumed, and expires it', async () => {
    const {
      rememberVisitedWorktree,
      requestSessionRestore,
      pendingSessionRestore,
      consumeSessionRestore
    } = await import('./last-session-by-host')
    rememberVisitedWorktree('h1', 'wt-a')
    expect(pendingSessionRestore('h1')).toBeNull()
    requestSessionRestore('h1')
    expect(pendingSessionRestore('h1')).toBe('wt-a')
    expect(pendingSessionRestore('h1')).toBe('wt-a')
    consumeSessionRestore('h1')
    expect(pendingSessionRestore('h1')).toBeNull()
    requestSessionRestore('h1')
    expect(pendingSessionRestore('h1', Date.now() + 60_000)).toBeNull()
    expect(pendingSessionRestore('h1')).toBeNull()
  })

  it('drops a request when the user opens a workspace on that server', async () => {
    const { rememberVisitedWorktree, requestSessionRestore, pendingSessionRestore } =
      await import('./last-session-by-host')
    rememberVisitedWorktree('h2', 'wt-old')
    requestSessionRestore('h2')
    rememberVisitedWorktree('h2', 'wt-new')
    expect(pendingSessionRestore('h2')).toBeNull()
  })
})
