import AsyncStorage from '@react-native-async-storage/async-storage'
import { Directory, File as FsFile, Paths } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import { useSyncExternalStore } from 'react'

// An optional picture per host, so hosts with similar names are told apart at a glance. Pictures are copied
// into the app's own folder; each gets a fresh name, so a replaced picture never shows from an image cache.
const KEY = 'orca:host-pictures'
const FOLDER = 'host-pictures'

let pictures: Record<string, string> = {}
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

function publish(next: Record<string, string>): void {
  pictures = next
  for (const listener of listeners) {
    listener()
  }
}

function folder(): Directory {
  const dir = new Directory(Paths.document, FOLDER)
  if (!dir.exists) {
    dir.create({ intermediates: true })
  }
  return dir
}

export function loadHostPictures(): Promise<void> {
  loading ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const value: unknown = raw ? JSON.parse(raw) : {}
      if (value && typeof value === 'object') {
        publish(
          Object.fromEntries(
            Object.entries(value).filter((entry): entry is [string, string] => {
              return typeof entry[1] === 'string' && new FsFile(entry[1]).exists
            })
          )
        )
      }
    })
    .catch(() => {
      loading = null
    })
  return loading
}

export function useHostPicture(hostId: string): string | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => pictures[hostId] ?? null
  )
}

async function persist(next: Record<string, string>): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(next))
  publish(next)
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

/** Lets the user pick and crop a square picture; false when they cancelled or denied access. */
export async function pickHostPicture(hostId: string): Promise<boolean> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (!permission.granted) {
    throw new Error('Allow photo access to choose a picture.')
  }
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
  const target = new FsFile(folder(), `${hostId.replace(/[^A-Za-z0-9_-]/g, '_')}-${Date.now()}.jpg`)
  new FsFile(asset.uri).copy(target)
  const previous = pictures[hostId]
  await persist({ ...pictures, [hostId]: target.uri })
  deleteQuietly(previous)
  return true
}

export async function removeHostPicture(hostId: string): Promise<void> {
  const previous = pictures[hostId]
  const next = { ...pictures }
  delete next[hostId]
  await persist(next)
  deleteQuietly(previous)
}
