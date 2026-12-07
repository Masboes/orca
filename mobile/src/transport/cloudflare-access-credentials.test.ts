import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => ({
  async: new Map<string, string>(),
  keychain: new Map<string, string>(),
  failIndexRead: false,
  failIndexWrite: false,
  failSecretRead: new Set<string>()
}))

vi.mock('react-native', () => ({ Platform: { OS: 'android' } }))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => {
      if (store.failIndexRead) {
        throw new Error('storage unavailable')
      }
      return store.async.get(key) ?? null
    },
    setItem: async (key: string, value: string) => {
      if (store.failIndexWrite) {
        throw new Error('disk full')
      }
      // Yield so concurrent saves would interleave without serialization.
      await Promise.resolve()
      store.async.set(key, value)
    },
    removeItem: async (key: string) => {
      store.async.delete(key)
    }
  }
}))

vi.mock('./pairing-keychain', () => ({
  readPairingKeychainItem: async (key: string) => {
    if (store.failSecretRead.has(key)) {
      throw new Error('keychain locked')
    }
    return store.keychain.get(key) ?? null
  },
  writePairingKeychainItem: async (key: string, value: string) => {
    store.keychain.set(key, value)
  },
  deletePairingKeychainItem: async (key: string) => {
    store.keychain.delete(key)
  }
}))

import {
  ensureCloudflareAccessLoaded,
  resetCloudflareAccessForTests,
  saveCloudflareAccessCredentials
} from './cloudflare-access-credentials'
import { getCachedCloudflareAccess } from './cloudflare-access-headers'

const A = { clientId: 'a.access', clientSecret: 'a-secret' }
const B = { clientId: 'b.access', clientSecret: 'b-secret' }

function seed(hostname: string, credentials: typeof A): void {
  const index: string[] = JSON.parse(store.async.get('orca:cf-access-hosts') ?? '[]')
  store.async.set('orca:cf-access-hosts', JSON.stringify([...index, hostname]))
  store.keychain.set(`orca.cf-access.${hostname}`, JSON.stringify(credentials))
}

describe('Cloudflare Access credential storage', () => {
  beforeEach(() => {
    store.async.clear()
    store.keychain.clear()
    store.failIndexRead = false
    store.failIndexWrite = false
    store.failSecretRead.clear()
    resetCloudflareAccessForTests()
  })

  it('keeps both hostnames when two saves overlap', async () => {
    await Promise.all([
      saveCloudflareAccessCredentials('wss://a.example.com', A),
      saveCloudflareAccessCredentials('wss://b.example.com', B)
    ])
    resetCloudflareAccessForTests()
    await ensureCloudflareAccessLoaded()
    expect(getCachedCloudflareAccess('wss://a.example.com')).toEqual(A)
    expect(getCachedCloudflareAccess('wss://b.example.com')).toEqual(B)
  })

  it('retries a load whose index read failed instead of remembering it as empty', async () => {
    seed('a.example.com', A)
    store.failIndexRead = true
    await ensureCloudflareAccessLoaded()
    expect(getCachedCloudflareAccess('wss://a.example.com')).toBeNull()
    store.failIndexRead = false
    await ensureCloudflareAccessLoaded()
    expect(getCachedCloudflareAccess('wss://a.example.com')).toEqual(A)
  })

  it('loads the other tokens when one keychain entry is unreadable', async () => {
    seed('a.example.com', A)
    seed('b.example.com', B)
    store.failSecretRead.add('orca.cf-access.a.example.com')
    await ensureCloudflareAccessLoaded()
    expect(getCachedCloudflareAccess('wss://b.example.com')).toEqual(B)
  })

  it('retries an entry that failed to load on the next load', async () => {
    seed('a.example.com', A)
    store.failSecretRead.add('orca.cf-access.a.example.com')
    await ensureCloudflareAccessLoaded()
    expect(getCachedCloudflareAccess('wss://a.example.com')).toBeNull()
    store.failSecretRead.clear()
    await ensureCloudflareAccessLoaded()
    expect(getCachedCloudflareAccess('wss://a.example.com')).toEqual(A)
  })

  it('rotates a token without rewriting the index', async () => {
    await saveCloudflareAccessCredentials('wss://a.example.com', A)
    store.failIndexWrite = true
    await saveCloudflareAccessCredentials('wss://a.example.com', B)
    expect(getCachedCloudflareAccess('wss://a.example.com')).toEqual(B)
  })

  it('returns the token a save replaced, or undefined when it was unreadable', async () => {
    await expect(saveCloudflareAccessCredentials('wss://a.example.com', A)).resolves.toBeNull()
    await expect(saveCloudflareAccessCredentials('wss://a.example.com', B)).resolves.toEqual(A)
    store.failSecretRead.add('orca.cf-access.a.example.com')
    await expect(saveCloudflareAccessCredentials('wss://a.example.com', A)).resolves.toBeUndefined()
  })

  it('reports a corrupt stored token as unknown, not as none', async () => {
    seed('a.example.com', A)
    store.keychain.set('orca.cf-access.a.example.com', 'not json')
    await expect(saveCloudflareAccessCredentials('wss://a.example.com', B)).resolves.toBeUndefined()
  })

  it('never lets a load land a token that a later save replaced', async () => {
    seed('a.example.com', A)
    const load = ensureCloudflareAccessLoaded()
    const clear = saveCloudflareAccessCredentials('wss://a.example.com', null)
    await Promise.all([load, clear])
    expect(getCachedCloudflareAccess('wss://a.example.com')).toBeNull()
  })

  it('leaves the dial cache unchanged when the save fails', async () => {
    store.failIndexWrite = true
    await expect(saveCloudflareAccessCredentials('wss://a.example.com', A)).rejects.toThrow()
    expect(getCachedCloudflareAccess('wss://a.example.com')).toBeNull()
  })

  it('clears a token, and treats clearing for an IP address as a no-op', async () => {
    await saveCloudflareAccessCredentials('wss://a.example.com', A)
    await saveCloudflareAccessCredentials('wss://a.example.com', null)
    expect(getCachedCloudflareAccess('wss://a.example.com')).toBeNull()
    expect(store.keychain.size).toBe(0)
    await expect(saveCloudflareAccessCredentials('wss://[::1]:443', null)).resolves.toBeNull()
    await expect(saveCloudflareAccessCredentials('wss://[::1]:443', A)).rejects.toThrow()
  })
})
