import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'
import {
  deletePairingKeychainItem,
  readPairingKeychainItem,
  writePairingKeychainItem
} from '../transport/pairing-keychain'
import type { ElevenLabsDictationLanguage } from './elevenlabs-transcription'

// Dictation through ElevenLabs instead of the desktop's speech model. The key lives in the keychain; the switch
// and language in AsyncStorage.
const SETTINGS_KEY = 'orca:elevenlabs-dictation'
const API_KEY_KEYCHAIN = 'orca.elevenlabs-api-key'

export type ElevenLabsDictationState = {
  enabled: boolean
  language: ElevenLabsDictationLanguage
  hasKey: boolean
}

let state: ElevenLabsDictationState = { enabled: false, language: 'auto', hasKey: false }
let apiKey: string | null = null
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

function publish(next: ElevenLabsDictationState): void {
  state = next
  for (const listener of listeners) {
    listener()
  }
}

function isLanguage(value: unknown): value is ElevenLabsDictationLanguage {
  return value === 'auto' || value === 'nl+en' || value === 'en+nl'
}

export function loadElevenLabsDictation(): Promise<void> {
  loading ??= (async () => {
    const [rawSettings, key] = await Promise.all([
      AsyncStorage.getItem(SETTINGS_KEY),
      readPairingKeychainItem(API_KEY_KEYCHAIN)
    ])
    const parsed: unknown = rawSettings ? JSON.parse(rawSettings) : null
    const settings = parsed && typeof parsed === 'object' ? parsed : {}
    apiKey = key || null
    publish({
      enabled: 'enabled' in settings && settings.enabled === true,
      language:
        'language' in settings && isLanguage(settings.language) ? settings.language : 'auto',
      hasKey: apiKey !== null
    })
  })().catch(() => {
    // Unreadable storage leaves ElevenLabs off; the next load retries.
    loading = null
  })
  return loading
}

export function useElevenLabsDictation(): ElevenLabsDictationState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => state
  )
}

/** The key when dictation should go to ElevenLabs, else null (then the desktop's speech model is used). */
export function activeElevenLabsKey(): {
  apiKey: string
  language: ElevenLabsDictationLanguage
} | null {
  return state.enabled && apiKey ? { apiKey, language: state.language } : null
}

export async function saveElevenLabsApiKey(key: string | null): Promise<void> {
  const trimmed = key?.trim() || null
  if (trimmed) {
    await writePairingKeychainItem(API_KEY_KEYCHAIN, trimmed)
  } else {
    await deletePairingKeychainItem(API_KEY_KEYCHAIN)
  }
  apiKey = trimmed
  publish({ ...state, hasKey: trimmed !== null, enabled: trimmed !== null && state.enabled })
  await persistSettings()
}

export async function setElevenLabsDictationOptions(
  options: Partial<Pick<ElevenLabsDictationState, 'enabled' | 'language'>>
): Promise<void> {
  publish({ ...state, ...options, enabled: (options.enabled ?? state.enabled) && state.hasKey })
  await persistSettings()
}

function persistSettings(): Promise<void> {
  return AsyncStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ enabled: state.enabled, language: state.language })
  )
}
