import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import {
  deletePairingKeychainItem,
  readPairingKeychainItem,
  writePairingKeychainItem
} from './pairing-keychain'
import {
  cloudflareAccessHostname,
  setCachedCloudflareAccess,
  resetCloudflareAccessCacheForTests,
  type CloudflareAccessCredentials
} from './cloudflare-access-headers'

// Persists Cloudflare Access service tokens per hostname (secret in the keychain) and fills the dial cache.
const INDEX_KEY = 'orca:cf-access-hosts'
// SecureStore keys allow only [A-Za-z0-9._-]; hostnames already fit once lowercased.
const SECRET_KEY_PREFIX = 'orca.cf-access.'
const WEB_SECRET_KEY_PREFIX = 'orca:web-cf-access:'

let loading: Promise<void> | null = null
// Loads and saves share one queue: saves read-modify-write the index, and a load must not land a token
// that a later save has already replaced.
let queue: Promise<unknown> = Promise.resolve()

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task)
  queue = run.catch(() => {})
  return run
}

export function ensureCloudflareAccessLoaded(): Promise<void> {
  // Any failed read (index or one entry) is retried on the next host load; entries already loaded stay.
  loading ??= enqueue(loadAll).then(
    (complete) => {
      if (!complete) {
        loading = null
      }
    },
    () => {
      loading = null
    }
  )
  return loading
}

async function loadAll(): Promise<boolean> {
  let complete = true
  for (const hostname of await readIndex()) {
    try {
      const raw = await readSecret(hostname)
      const parsed = raw ? parseCredentials(raw) : null
      if (parsed) {
        setCachedCloudflareAccess(hostname, parsed)
      }
    } catch {
      // One unreadable entry must not keep the others from loading.
      complete = false
    }
  }
  return complete
}

/** Resolves to the token stored before this save (null for none), or undefined when it could not be read. */
export function saveCloudflareAccessCredentials(
  endpoint: string,
  credentials: CloudflareAccessCredentials | null
): Promise<CloudflareAccessCredentials | null | undefined> {
  return enqueue(() => writeCredentials(endpoint, credentials))
}

async function writeCredentials(
  endpoint: string,
  credentials: CloudflareAccessCredentials | null
): Promise<CloudflareAccessCredentials | null | undefined> {
  const hostname = cloudflareAccessHostname(endpoint)
  if (!hostname) {
    if (credentials) {
      throw new Error('A Cloudflare token needs a hostname address, not an IP literal.')
    }
    return null
  }
  // Throws when storage is unreadable, so a save never rewrites the index from a failed read.
  const index = new Set(await readIndex())
  const indexed = index.has(hostname)
  // Indexed but missing, corrupt or unreadable is unknown, never "none": a rollback must not delete on a guess.
  const previous = indexed
    ? await readSecret(hostname).then(
        (raw) => (raw ? (parseCredentials(raw) ?? undefined) : undefined),
        () => undefined
      )
    : null
  if (credentials) {
    await writeSecret(hostname, JSON.stringify(credentials))
    index.add(hostname)
  } else {
    index.delete(hostname)
  }
  // A token rotation leaves the index as it is, so the secret write is the whole change.
  if (indexed !== Boolean(credentials)) {
    await AsyncStorage.setItem(INDEX_KEY, JSON.stringify([...index]))
  }
  if (!credentials) {
    await deleteSecret(hostname).catch(() => {})
  }
  // The dial cache changes only once the change is stored.
  setCachedCloudflareAccess(hostname, credentials)
  return previous
}

function parseCredentials(raw: string): CloudflareAccessCredentials | null {
  try {
    const value: unknown = JSON.parse(raw)
    if (
      value &&
      typeof value === 'object' &&
      'clientId' in value &&
      typeof value.clientId === 'string' &&
      'clientSecret' in value &&
      typeof value.clientSecret === 'string' &&
      value.clientId &&
      value.clientSecret
    ) {
      return { clientId: value.clientId, clientSecret: value.clientSecret }
    }
  } catch {
    // Unreadable entries are skipped.
  }
  return null
}

// A missing index is empty; a failed read throws, so it is retried instead of remembered as empty.
async function readIndex(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(INDEX_KEY)
  if (raw === null) {
    return []
  }
  const value: unknown = JSON.parse(raw)
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
}

// Expo SecureStore has no web backend; web keeps the token in AsyncStorage like the device token.
function readSecret(hostname: string): Promise<string | null> {
  return Platform.OS === 'web'
    ? AsyncStorage.getItem(WEB_SECRET_KEY_PREFIX + hostname)
    : readPairingKeychainItem(SECRET_KEY_PREFIX + hostname)
}

function writeSecret(hostname: string, value: string): Promise<void> {
  return Platform.OS === 'web'
    ? AsyncStorage.setItem(WEB_SECRET_KEY_PREFIX + hostname, value)
    : writePairingKeychainItem(SECRET_KEY_PREFIX + hostname, value)
}

function deleteSecret(hostname: string): Promise<void> {
  return Platform.OS === 'web'
    ? AsyncStorage.removeItem(WEB_SECRET_KEY_PREFIX + hostname)
    : deletePairingKeychainItem(SECRET_KEY_PREFIX + hostname)
}

export function resetCloudflareAccessForTests(): void {
  resetCloudflareAccessCacheForTests()
  loading = null
  queue = Promise.resolve()
}
