import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cloudflareAccessHeaders,
  cloudflareAccessHostname,
  isValidCloudflareAccessValue,
  openWebSocket,
  resetCloudflareAccessCacheForTests,
  setCachedCloudflareAccess
} from './cloudflare-access-headers'

const TOKEN = { clientId: 'id.access', clientSecret: 'secret' }

describe('Cloudflare Access headers', () => {
  afterEach(() => {
    resetCloudflareAccessCacheForTests()
    vi.unstubAllGlobals()
  })

  it('keys tokens by hostname, whatever the scheme or port', () => {
    expect(cloudflareAccessHostname('wss://Desk.Example.com:443')).toBe('desk.example.com')
    expect(cloudflareAccessHostname('not a url')).toBeNull()
    expect(cloudflareAccessHostname('wss://100.65.65.123:443')).toBeNull()
    expect(cloudflareAccessHostname('wss://desk.example.com.')).toBe('desk.example.com')
    setCachedCloudflareAccess('desk.example.com', TOKEN)
    expect(cloudflareAccessHeaders('wss://desk.example.com:443')).toEqual({
      'CF-Access-Client-Id': 'id.access',
      'CF-Access-Client-Secret': 'secret'
    })
    expect(cloudflareAccessHeaders('ws://100.65.65.123:6769')).toBeUndefined()
  })

  it('never sends the token over a plain ws:// dial, even to the same hostname', () => {
    setCachedCloudflareAccess('desk.example.com', TOKEN)
    expect(cloudflareAccessHeaders('ws://desk.example.com:80')).toBeUndefined()
  })

  it('accepts only visible ASCII token values', () => {
    expect(isValidCloudflareAccessValue('abc.access')).toBe(true)
    expect(isValidCloudflareAccessValue('has space')).toBe(false)
    expect(isValidCloudflareAccessValue('abc;def')).toBe(false)
    expect(isValidCloudflareAccessValue('caf\u00e9')).toBe(false)
  })

  it('dials with the headers only where a token is stored', () => {
    const calls: unknown[][] = []
    vi.stubGlobal(
      'WebSocket',
      class {
        constructor(...args: unknown[]) {
          calls.push(args)
        }
      }
    )
    setCachedCloudflareAccess('desk.example.com', TOKEN)
    openWebSocket('wss://desk.example.com:443')
    openWebSocket('ws://100.65.65.123:6769')
    expect(calls[0]).toEqual([
      'wss://desk.example.com:443',
      null,
      { headers: { 'CF-Access-Client-Id': 'id.access', 'CF-Access-Client-Secret': 'secret' } }
    ])
    expect(calls[1]).toEqual(['ws://100.65.65.123:6769'])
  })

  it('stops sending once the token is cleared', () => {
    setCachedCloudflareAccess('desk.example.com', TOKEN)
    setCachedCloudflareAccess('desk.example.com', null)
    expect(cloudflareAccessHeaders('wss://desk.example.com')).toBeUndefined()
  })
})
