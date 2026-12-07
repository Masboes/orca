import { beforeEach, describe, expect, it, vi } from 'vitest'

const store = vi.hoisted(() => ({
  async: new Map<string, string>(),
  keychain: new Map<string, string>(),
  failWrite: false,
  failKeychainRead: false
}))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.async.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      if (store.failWrite) {
        throw new Error('disk full')
      }
      store.async.set(key, value)
    }
  }
}))

vi.mock('../transport/pairing-keychain', () => ({
  readPairingKeychainItem: async (key: string) => {
    if (store.failKeychainRead) {
      throw new Error('locked')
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

async function freshModule() {
  vi.resetModules()
  return import('./elevenlabs-dictation-settings')
}

describe('ElevenLabs dictation settings', () => {
  beforeEach(() => {
    store.async.clear()
    store.keychain.clear()
    store.failWrite = false
    store.failKeychainRead = false
  })

  it('uses ElevenLabs only once a saved key and switch are known', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    store.async.set(
      'orca:elevenlabs-dictation',
      JSON.stringify({ enabled: true, language: 'nl+en' })
    )
    const settings = await freshModule()
    await expect(settings.resolveElevenLabsDictation()).resolves.toEqual({
      apiKey: 'sk_test',
      language: 'nl+en'
    })
  })

  it('keeps the stored key when the preference JSON is corrupt', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    store.async.set('orca:elevenlabs-dictation', '{not json')
    const settings = await freshModule()
    await settings.loadElevenLabsDictation()
    await expect(settings.resolveElevenLabsDictation()).resolves.toBeNull()
    await settings.setElevenLabsDictationOptions({ enabled: true })
    await expect(settings.resolveElevenLabsDictation()).resolves.toMatchObject({
      apiKey: 'sk_test'
    })
  })

  it('refuses to guess the provider when ElevenLabs is on but the keychain cannot be read', async () => {
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    store.failKeychainRead = true
    const settings = await freshModule()
    await expect(settings.resolveElevenLabsDictation()).rejects.toThrow('could not be read')
    store.failKeychainRead = false
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    await expect(settings.resolveElevenLabsDictation()).resolves.toMatchObject({
      apiKey: 'sk_test'
    })
  })

  it('keeps desktop dictation working when only the keychain is locked', async () => {
    store.failKeychainRead = true
    const settings = await freshModule()
    await expect(settings.resolveElevenLabsDictation()).resolves.toBeNull()
  })

  it('fails closed when ElevenLabs is on but the stored key is gone', async () => {
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await expect(settings.resolveElevenLabsDictation()).rejects.toThrow('could not be read')
  })

  it('fails closed after a key removal whose "off" write failed', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await settings.loadElevenLabsDictation()
    store.failWrite = true
    await expect(settings.saveElevenLabsApiKey(null)).rejects.toThrow()
    await expect(settings.resolveElevenLabsDictation()).rejects.toThrow('could not be read')
  })

  it('changes the switch only after it is stored', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    const settings = await freshModule()
    await settings.loadElevenLabsDictation()
    store.failWrite = true
    await expect(settings.setElevenLabsDictationOptions({ enabled: true })).rejects.toThrow()
    await expect(settings.resolveElevenLabsDictation()).resolves.toBeNull()
  })
})
