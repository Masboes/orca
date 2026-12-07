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
  return import('./cloud-dictation-settings')
}

describe('cloud dictation settings', () => {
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
    await expect(settings.resolveCloudDictation()).resolves.toEqual({
      provider: 'elevenlabs',
      apiKey: 'sk_test',
      language: 'nl+en'
    })
  })

  it('keeps the stored key when the preference JSON is corrupt', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    store.async.set('orca:elevenlabs-dictation', '{not json')
    const settings = await freshModule()
    await settings.loadCloudDictation()
    await expect(settings.resolveCloudDictation()).resolves.toBeNull()
    await settings.setCloudDictationOptions({ enabled: true })
    await expect(settings.resolveCloudDictation()).resolves.toMatchObject({
      apiKey: 'sk_test'
    })
  })

  it('refuses to guess the provider when ElevenLabs is on but the keychain cannot be read', async () => {
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    store.failKeychainRead = true
    const settings = await freshModule()
    await expect(settings.resolveCloudDictation()).rejects.toThrow('could not be read')
    store.failKeychainRead = false
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    await expect(settings.resolveCloudDictation()).resolves.toMatchObject({
      apiKey: 'sk_test'
    })
  })

  it('keeps desktop dictation working when only the keychain is locked', async () => {
    store.failKeychainRead = true
    const settings = await freshModule()
    await expect(settings.resolveCloudDictation()).resolves.toBeNull()
  })

  it('fails closed when ElevenLabs is on but the stored key is gone', async () => {
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await expect(settings.resolveCloudDictation()).rejects.toThrow('has no API key yet')
  })

  it('fails closed after a key removal whose "off" write failed', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await settings.loadCloudDictation()
    store.failWrite = true
    await expect(settings.saveCloudDictationApiKey('elevenlabs', null)).rejects.toThrow()
    await expect(settings.resolveCloudDictation()).rejects.toThrow('has no API key yet')
  })

  it('changes the switch only after it is stored', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'sk_test')
    const settings = await freshModule()
    await settings.loadCloudDictation()
    store.failWrite = true
    await expect(settings.setCloudDictationOptions({ enabled: true })).rejects.toThrow()
    await expect(settings.resolveCloudDictation()).resolves.toBeNull()
  })

  it('sends dictation to OpenAI with its own key once that model is chosen', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'el_key')
    store.keychain.set('orca.openai-api-key', 'sk-proj-test')
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await settings.setCloudDictationOptions({ provider: 'openai' })
    await expect(settings.resolveCloudDictation()).resolves.toEqual({
      provider: 'openai',
      apiKey: 'sk-proj-test',
      language: 'auto'
    })
    expect(JSON.parse(store.async.get('orca:elevenlabs-dictation')!)).toMatchObject({
      provider: 'openai',
      enabled: true
    })
  })

  it('refuses to dictate, never falls back, when the chosen model has no key yet', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'el_key')
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await settings.setCloudDictationOptions({ provider: 'openai' })
    await expect(settings.resolveCloudDictation()).rejects.toThrow('OpenAI has no API key yet')
    await settings.saveCloudDictationApiKey('openai', 'sk-proj-test')
    await expect(settings.resolveCloudDictation()).resolves.toMatchObject({ provider: 'openai' })
  })

  it('switching models keeps cloud dictation off when the user turned it off', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'el_key')
    store.keychain.set('orca.openai-api-key', 'sk-proj-test')
    const settings = await freshModule()
    await settings.setCloudDictationOptions({ provider: 'openai' })
    await expect(settings.resolveCloudDictation()).resolves.toBeNull()
  })

  it('an unreadable key on the newly chosen model stays fail-closed and is not stored as off', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'el_key')
    store.async.set('orca:elevenlabs-dictation', JSON.stringify({ enabled: true }))
    const settings = await freshModule()
    await settings.loadCloudDictation()
    await settings.setCloudDictationOptions({ provider: 'openai' })
    expect(JSON.parse(store.async.get('orca:elevenlabs-dictation')!)).toMatchObject({
      enabled: true,
      provider: 'openai'
    })
  })

  it('removing one model’s key leaves the other key in place', async () => {
    store.keychain.set('orca.elevenlabs-api-key', 'el_key')
    store.keychain.set('orca.openai-api-key', 'sk-proj-test')
    const settings = await freshModule()
    await settings.saveCloudDictationApiKey('openai', null)
    expect(store.keychain.get('orca.elevenlabs-api-key')).toBe('el_key')
    expect(store.keychain.has('orca.openai-api-key')).toBe(false)
  })
})
