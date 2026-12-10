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
