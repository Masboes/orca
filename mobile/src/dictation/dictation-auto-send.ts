import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

// Off by default: Enter right after a dictation's text lands in the terminal, so talking is enough to send.
const KEY = 'orca:dictation-auto-send'

let enabled = false
const listeners = new Set<() => void>()

function publish(next: boolean): void {
  enabled = next
  for (const listener of listeners) {
    listener()
  }
}

export function isDictationAutoSendEnabled(): boolean {
  return enabled
}

export function useDictationAutoSend(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => enabled
  )
}

export async function loadDictationAutoSend(): Promise<void> {
  try {
    publish((await AsyncStorage.getItem(KEY)) === 'true')
  } catch {
    // Unreadable storage keeps the safe default: no automatic Enter.
  }
}

/** Changes only once stored, so the switch never shows a choice the next launch would not keep. */
export async function setDictationAutoSend(next: boolean): Promise<void> {
  await AsyncStorage.setItem(KEY, String(next))
  publish(next)
}
