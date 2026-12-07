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

export function ensureCloudflareAccessLoaded(): Promise<void> {
  loading ??= loadAll().catch(() => {
    // A failed read dials without the headers, which Access refuses visibly; retry on the next load.
    loading = null
  })
  return loading
}

async function loadAll(): Promise<void> {
  for (const hostname of await readIndex()) {
    const raw = await readSecret(hostname)
    const parsed = raw ? parseCredentials(raw) : null
    if (parsed) {
      setCachedCloudflareAccess(hostname, parsed)
    }
  }
}

export async function saveCloudflareAccessCredentials(
  endpoint: string,
  credentials: CloudflareAccessCredentials | null
): Promise<void> {
  const hostname = cloudflareAccessHostname(endpoint)
  if (!hostname) {
    throw new Error('This address has no hostname to attach a Cloudflare token to.')
  }
  await ensureCloudflareAccessLoaded()
  const index = new Set(await readIndex())
  if (credentials) {
    await writeSecret(hostname, JSON.stringify(credentials))
    index.add(hostname)
    setCachedCloudflareAccess(hostname, credentials)
  } else {
    await deleteSecret(hostname)
    index.delete(hostname)
    setCachedCloudflareAccess(hostname, null)
  }
  await AsyncStorage.setItem(INDEX_KEY, JSON.stringify([...index]))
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

async function readIndex(): Promise<string[]> {
  try {
    const value: unknown = JSON.parse((await AsyncStorage.getItem(INDEX_KEY)) ?? '[]')
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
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
}
