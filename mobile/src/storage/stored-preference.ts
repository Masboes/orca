import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'

export type StoredPreference<T> = {
  get: () => T
  use: () => T
  load: () => Promise<void>
  /** Changes only once stored, so a control never shows a choice the next launch would not keep. */
  set: (next: T) => Promise<void>
}

/** A small app-wide preference kept in AsyncStorage; unreadable or invalid values keep the default. */
export function createStoredPreference<T>(
  key: string,
  fallback: T,
  parse: (raw: string) => T | undefined,
  serialize: (value: T) => string = String
): StoredPreference<T> {
  let value = fallback
  // A write during the startup read wins: the read must not publish the older stored value over it.
  let writes = 0
  const listeners = new Set<() => void>()
  const publish = (next: T) => {
    value = next
    for (const listener of listeners) {
      listener()
    }
  }
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }
  return {
    get: () => value,
    use: () => useSyncExternalStore(subscribe, () => value),
    load: async () => {
      const writesBefore = writes
      try {
        const raw = await AsyncStorage.getItem(key)
        const parsed = raw === null ? undefined : parse(raw)
        if (parsed !== undefined && writes === writesBefore) {
          publish(parsed)
        }
      } catch {
        // Keep the default.
      }
    },
    set: async (next) => {
      await AsyncStorage.setItem(key, serialize(next))
      writes += 1
      publish(next)
    }
  }
}
