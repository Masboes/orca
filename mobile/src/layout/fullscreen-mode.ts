import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

// Full screen hides the Android status bar (time, battery, notifications) to give the content its rows.
const FULLSCREEN_KEY = 'orca:fullscreen'

let enabled = false
const listeners = new Set<() => void>()

function publish(next: boolean): void {
  if (next === enabled) {
    return
  }
  enabled = next
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useFullscreenMode(): boolean {
  return useSyncExternalStore(subscribe, () => enabled)
}

export async function loadFullscreenMode(): Promise<void> {
  try {
    publish((await AsyncStorage.getItem(FULLSCREEN_KEY)) === 'true')
  } catch {
    // A failed read keeps the status bar; it is never worse than before.
  }
}

export function setFullscreenMode(next: boolean): void {
  publish(next)
  void AsyncStorage.setItem(FULLSCREEN_KEY, String(next)).catch(() => {})
}
