import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cloudflareAccessHeaders,
  cloudflareAccessHostname,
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
    expect(cloudflareAccessHostname('wss://Dev.Boezer.ai:443')).toBe('dev.boezer.ai')
    expect(cloudflareAccessHostname('not a url')).toBeNull()
    setCachedCloudflareAccess('dev.boezer.ai', TOKEN)
    expect(cloudflareAccessHeaders('wss://dev.boezer.ai:443')).toEqual({
      'CF-Access-Client-Id': 'id.access',
      'CF-Access-Client-Secret': 'secret'
    })
    expect(cloudflareAccessHeaders('ws://100.65.65.123:6769')).toBeUndefined()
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
    setCachedCloudflareAccess('dev.boezer.ai', TOKEN)
    openWebSocket('wss://dev.boezer.ai:443')
    openWebSocket('ws://100.65.65.123:6769')
    expect(calls[0]).toEqual([
      'wss://dev.boezer.ai:443',
      null,
      { headers: { 'CF-Access-Client-Id': 'id.access', 'CF-Access-Client-Secret': 'secret' } }
    ])
    expect(calls[1]).toEqual(['ws://100.65.65.123:6769'])
  })

  it('stops sending once the token is cleared', () => {
    setCachedCloudflareAccess('dev.boezer.ai', TOKEN)
    setCachedCloudflareAccess('dev.boezer.ai', null)
    expect(cloudflareAccessHeaders('wss://dev.boezer.ai')).toBeUndefined()
  })
})
