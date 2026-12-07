import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useSyncExternalStore } from 'react'
import {
  deletePairingKeychainItem,
  readPairingKeychainItem,
  writePairingKeychainItem
} from '../transport/pairing-keychain'
import { CLOUD_DICTATION_LANGUAGES, type CloudDictationLanguage } from './cloud-dictation-language'

// Dictation through a cloud speech model with the user's own key, instead of the desktop's model. The keys live
// in the keychain (one per provider); the switch, provider and language in AsyncStorage.
const SETTINGS_KEY = 'orca:elevenlabs-dictation'

export type CloudDictationProvider = 'elevenlabs' | 'openai'
export const CLOUD_DICTATION_PROVIDERS: readonly CloudDictationProvider[] = ['elevenlabs', 'openai']
export const CLOUD_DICTATION_PROVIDER_NAMES: Record<CloudDictationProvider, string> = {
  elevenlabs: 'ElevenLabs',
  openai: 'OpenAI'
}
const KEYCHAIN_ITEMS: Record<CloudDictationProvider, string> = {
  elevenlabs: 'orca.elevenlabs-api-key',
  openai: 'orca.openai-api-key'
}

export type CloudDictationState = {
  enabled: boolean
  provider: CloudDictationProvider
  language: CloudDictationLanguage
  /** Whether the chosen provider has a key. */
  hasKey: boolean
  keys: Record<CloudDictationProvider, boolean>
}

type StoredSettings = Pick<CloudDictationState, 'enabled' | 'provider' | 'language'>

let state: CloudDictationState = {
  enabled: false,
  provider: 'elevenlabs',
  language: 'auto',
  hasKey: false,
  keys: { elevenlabs: false, openai: false }
}
const apiKeys: Record<CloudDictationProvider, string | null> = { elevenlabs: null, openai: null }
// A key the keychain could not read is unknown, not absent.
const keyUnreadable: Record<CloudDictationProvider, boolean> = { elevenlabs: false, openai: false }
let loading: Promise<void> | null = null
let loaded = false
// Load and saves run one at a time, so a slow launch read cannot overwrite a newer save.
let queue: Promise<unknown> = Promise.resolve()
const listeners = new Set<() => void>()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

function publish(next: StoredSettings): void {
  const keys = { elevenlabs: apiKeys.elevenlabs !== null, openai: apiKeys.openai !== null }
  state = { ...next, keys, hasKey: keys[next.provider] }
  for (const listener of listeners) {
    listener()
  }
}

function stored(): StoredSettings {
  return { enabled: state.enabled, provider: state.provider, language: state.language }
}

function parseSettings(raw: string | null): StoredSettings {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    const settings = parsed && typeof parsed === 'object' ? parsed : {}
    const provider = 'provider' in settings ? settings.provider : undefined
    const language = 'language' in settings ? settings.language : undefined
    return {
      enabled: 'enabled' in settings && settings.enabled === true,
      // Settings saved before OpenAI existed have no provider: they were ElevenLabs.
      provider: CLOUD_DICTATION_PROVIDERS.find((p) => p === provider) ?? 'elevenlabs',
      language: CLOUD_DICTATION_LANGUAGES.find((l) => l === language) ?? 'auto'
    }
  } catch {
    // A corrupt preference falls back to defaults; the stored keys still load.
    return { enabled: false, provider: 'elevenlabs', language: 'auto' }
  }
}

export function loadCloudDictation(): Promise<void> {
  loading ??= enqueue(async () => {
    const settings = parseSettings(await AsyncStorage.getItem(SETTINGS_KEY))
    // A locked keychain must not block desktop dictation. An unreadable key is unknown, not absent: dictation
    // fails closed if that provider is on, and the next load (a dictation or a Settings visit) reads it again.
    let keyReadFailed = false
    for (const provider of CLOUD_DICTATION_PROVIDERS) {
      keyUnreadable[provider] = false
      const key = await readPairingKeychainItem(KEYCHAIN_ITEMS[provider]).catch(() => {
        keyReadFailed = true
        keyUnreadable[provider] = true
        return null
      })
      apiKeys[provider] = key || null
    }
    loaded = true
    publish(settings)
    if (keyReadFailed) {
      loading = null
    }
  }).catch(() => {
    // Unreadable storage leaves cloud dictation off for now; the next dictation or Settings visit retries.
    loading = null
  })
  return loading
}

export function useCloudDictation(): CloudDictationState {
  // Each screen that shows the choice retries a load that failed (e.g. a key the keychain could not read).
  useEffect(() => {
    void loadCloudDictation()
  }, [])
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => state
  )
}

export type ResolvedCloudDictation = {
  provider: CloudDictationProvider
  apiKey: string
  language: CloudDictationLanguage
}

/** Where this dictation goes, decided only once the saved choice is known (null: the desktop's model). */
export async function resolveCloudDictation(): Promise<ResolvedCloudDictation | null> {
  await loadCloudDictation()
  if (!loaded) {
    throw new Error('Could not read the voice settings on this phone. Try again.')
  }
  const apiKey = apiKeys[state.provider]
  if (state.enabled && !apiKey) {
    // Fail closed: a cloud model was chosen, so audio must not silently go to the desktop instead.
    const name = CLOUD_DICTATION_PROVIDER_NAMES[state.provider]
    throw new Error(
      keyUnreadable[state.provider]
        ? `${name} is on but its key could not be read. Enter it again in Settings → Voice.`
        : `${name} has no API key yet. Add it in Settings → Voice, or turn cloud dictation off.`
    )
  }
  return state.enabled && apiKey
    ? { provider: state.provider, apiKey, language: state.language }
    : null
}

// Saves build on the loaded settings; after a failed load they would overwrite the user's choices with defaults.
async function requireLoaded(): Promise<void> {
  await loadCloudDictation()
  if (!loaded) {
    throw new Error('Could not read the voice settings on this phone. Try again.')
  }
}

export async function saveCloudDictationApiKey(
  provider: CloudDictationProvider,
  key: string | null
): Promise<void> {
  await requireLoaded()
  return enqueue(async () => {
    const trimmed = key?.trim() || null
    if (trimmed) {
      await writePairingKeychainItem(KEYCHAIN_ITEMS[provider], trimmed)
    } else {
      await deletePairingKeychainItem(KEYCHAIN_ITEMS[provider])
    }
    // Memory follows the keychain at once. On removal the switch stays on (failing closed) until "off" is stored,
    // so a failed preference write cannot quietly hand the next recording to the desktop.
    apiKeys[provider] = trimmed
    keyUnreadable[provider] = false
    publish(stored())
    const next = stored()
    // Removing the chosen model's key turns cloud dictation off; the other model's key changes nothing.
    next.enabled = next.enabled && (provider !== next.provider || trimmed !== null)
    await persistSettings(next)
    publish(next)
  })
}

export async function setCloudDictationOptions(options: Partial<StoredSettings>): Promise<void> {
  await requireLoaded()
  return enqueue(async () => {
    const next = { ...stored(), ...options }
    // Turning it on needs a key. Switching models keeps the switch as it is: a model without a key then refuses
    // to dictate (fail closed) instead of quietly sending audio to the desktop.
    if (options.enabled === true && apiKeys[next.provider] === null) {
      next.enabled = false
    }
    // Published only once stored, so the switch never shows a choice the next launch would not keep.
    await persistSettings(next)
    publish(next)
  })
}

function persistSettings(next: StoredSettings): Promise<void> {
  return AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
}
