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
let loaded = false
// Load and saves run one at a time, so a slow launch read cannot overwrite a newer save.
let queue: Promise<unknown> = Promise.resolve()
const listeners = new Set<() => void>()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

function publish(next: ElevenLabsDictationState): void {
  state = next
  for (const listener of listeners) {
    listener()
  }
}

function isLanguage(value: unknown): value is ElevenLabsDictationLanguage {
  return value === 'auto' || value === 'nl+en' || value === 'en+nl'
}

function parseSettings(raw: string | null): Pick<ElevenLabsDictationState, 'enabled' | 'language'> {
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    const settings = parsed && typeof parsed === 'object' ? parsed : {}
    return {
      enabled: 'enabled' in settings && settings.enabled === true,
      language: 'language' in settings && isLanguage(settings.language) ? settings.language : 'auto'
    }
  } catch {
    // A corrupt preference falls back to defaults; the stored key still loads.
    return { enabled: false, language: 'auto' }
  }
}

export function loadElevenLabsDictation(): Promise<void> {
  loading ??= enqueue(async () => {
    const [rawSettings, key] = await Promise.all([
      AsyncStorage.getItem(SETTINGS_KEY),
      readPairingKeychainItem(API_KEY_KEYCHAIN)
    ])
    apiKey = key || null
    loaded = true
    publish({ ...parseSettings(rawSettings), hasKey: apiKey !== null })
  }).catch(() => {
    // Unreadable storage leaves ElevenLabs off for now; the next dictation or Settings visit retries.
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

/** Where this dictation goes, decided only once the saved choice is known (null: the desktop's model). */
export async function resolveElevenLabsDictation(): Promise<{
  apiKey: string
  language: ElevenLabsDictationLanguage
} | null> {
  await loadElevenLabsDictation()
  if (!loaded) {
    throw new Error('Could not read the voice settings on this phone. Try again.')
  }
  return state.enabled && apiKey ? { apiKey, language: state.language } : null
}

export function saveElevenLabsApiKey(key: string | null): Promise<void> {
  return enqueue(async () => {
    const trimmed = key?.trim() || null
    if (trimmed) {
      await writePairingKeychainItem(API_KEY_KEYCHAIN, trimmed)
    } else {
      await deletePairingKeychainItem(API_KEY_KEYCHAIN)
    }
    const next = { ...state, hasKey: trimmed !== null, enabled: trimmed !== null && state.enabled }
    await persistSettings(next)
    apiKey = trimmed
    publish(next)
  })
}

export function setElevenLabsDictationOptions(
  options: Partial<Pick<ElevenLabsDictationState, 'enabled' | 'language'>>
): Promise<void> {
  return enqueue(async () => {
    const next = { ...state, ...options }
    next.enabled = next.enabled && next.hasKey
    // Published only once stored, so the switch never shows a choice the next launch would not keep.
    await persistSettings(next)
    publish(next)
  })
}

function persistSettings(next: ElevenLabsDictationState): Promise<void> {
  return AsyncStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ enabled: next.enabled, language: next.language })
  )
}
