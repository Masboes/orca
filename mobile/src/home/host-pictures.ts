import AsyncStorage from '@react-native-async-storage/async-storage'
import { Directory, File as FsFile, Paths } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { useSyncExternalStore } from 'react'

// An optional picture per host, so hosts with similar names are told apart at a glance. Pictures are copied
// into the app's own folder; each gets a fresh name, so a replaced picture never shows from an image cache.
const KEY = 'orca:host-pictures'
const FOLDER = 'host-pictures'

let pictures: Record<string, string> = {}
let loaded: Promise<void> | null = null
// Every change runs after the previous one and starts from the stored map, so no edit can undo another.
let queue: Promise<unknown> = Promise.resolve()
const listeners = new Set<() => void>()

function publish(next: Record<string, string>): void {
  pictures = next
  for (const listener of listeners) {
    listener()
  }
}

function fileExists(uri: string): boolean {
  try {
    return new FsFile(uri).exists
  } catch {
    // Unsure is not missing: keep the mapping; the card falls back to the icon if it fails to load.
    return true
  }
}

function deleteQuietly(uri: string | undefined): void {
  if (!uri) {
    return
  }
  try {
    new FsFile(uri).delete()
  } catch {
    // A leftover picture file only costs a little space.
  }
}

async function readStored(): Promise<Record<string, string>> {
  const raw = await AsyncStorage.getItem(KEY)
  let value: unknown = {}
  try {
    value = raw ? JSON.parse(raw) : {}
  } catch {
    // A damaged map must not block every later edit; the next save replaces it.
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {}
  }
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string' && fileExists(entry[1])
    )
  )
}

export function loadHostPictures(): Promise<void> {
  if (loaded) {
    return loaded
  }
  // In the edit queue, so a slow first read can never publish over a newer edit.
  const load = queue
    .then(readStored)
    .then(publish)
    .catch(() => {
      loaded = null
    })
  loaded = load
  queue = load
  return load
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  // Retries a startup load that failed.
  void loadHostPictures()
  return () => {
    listeners.delete(listener)
  }
}

export function useHostPicture(hostId: string): string | null {
  return useSyncExternalStore(subscribe, () => pictures[hostId] ?? null)
}

/** Runs one change on the stored map; a failed read or write changes nothing. */
function change(
  edit: (current: Record<string, string>) => Record<string, string>
): Promise<{ before: Record<string, string>; after: Record<string, string> }> {
  const run = queue.then(async () => {
    const before = await readStored()
    const after = edit(before)
    await AsyncStorage.setItem(KEY, JSON.stringify(after))
    publish(after)
    return { before, after }
  })
  queue = run.catch(() => undefined)
  return run
}

/** Lets the user pick and crop a square picture; false when they cancelled. */
export async function pickHostPicture(hostId: string): Promise<boolean> {
  // The Android system photo picker grants access to the chosen picture only; no library permission needed.
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8
  })
  const asset = result.canceled ? null : result.assets[0]
  if (!asset?.uri) {
    return false
  }
  const dir = new Directory(Paths.document, FOLDER)
  if (!dir.exists) {
    dir.create({ intermediates: true })
  }
  const target = new FsFile(dir, `${hostId.replace(/[^A-Za-z0-9_-]/g, '_')}-${Date.now()}.jpg`)
  try {
    new FsFile(asset.uri).copy(target)
  } catch (error) {
    deleteQuietly(target.uri)
    throw error
  } finally {
    // The crop is the picker's own cache copy; ours is in the app folder now.
    if (asset.uri.startsWith(Paths.cache.uri)) {
      deleteQuietly(asset.uri)
    }
  }
  try {
    const { before } = await change((current) => ({ ...current, [hostId]: target.uri }))
    deleteQuietly(before[hostId])
  } catch (error) {
    deleteQuietly(target.uri)
    throw error
  }
  return true
}

export async function removeHostPicture(hostId: string): Promise<void> {
  const { before } = await change((current) => {
    const next = { ...current }
    delete next[hostId]
    return next
  })
  deleteQuietly(before[hostId])
}
