import AsyncStorage from '@react-native-async-storage/async-storage'
import { LAST_VISITED_WORKTREE_STORAGE_KEY } from './last-visited-worktree-repo'

// The workspace open last on each server, so a server switch or an app start lands back in it.
export const LAST_SESSION_BY_HOST_STORAGE_KEY = 'orca:last-session-by-host'

export function readLastSessionByHost(raw: string | null): Record<string, string> {
  if (!raw) {
    return {}
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {}
    }
    const out: Record<string, string> = {}
    for (const [hostId, worktreeId] of Object.entries(parsed)) {
      if (typeof worktreeId === 'string' && worktreeId !== '') {
        out[hostId] = worktreeId
      }
    }
    return out
  } catch {
    return {}
  }
}

// Writes are chained so two quick visits cannot overwrite each other's read-modify-write.
let writeChain: Promise<void> = Promise.resolve()

/** Records an opened workspace: the app-wide last visit and this server's last session. */
export function rememberVisitedWorktree(hostId: string, worktreeId: string): void {
  void AsyncStorage.setItem(
    LAST_VISITED_WORKTREE_STORAGE_KEY,
    JSON.stringify({ hostId, worktreeId })
  ).catch(() => {})
  writeChain = writeChain
    .then(async () => {
      const map = readLastSessionByHost(
        await AsyncStorage.getItem(LAST_SESSION_BY_HOST_STORAGE_KEY)
      )
      map[hostId] = worktreeId
      await AsyncStorage.setItem(LAST_SESSION_BY_HOST_STORAGE_KEY, JSON.stringify(map))
    })
    .catch(() => {})
}

// Servers whose page should reopen the last session once: set by a server switch and the launch auto-open,
// never by Back, so leaving a session for the server's list does not bounce straight back in.
const pendingRestore = new Set<string>()

export function requestSessionRestore(hostId: string): void {
  pendingRestore.add(hostId)
}

export function hasSessionRestore(hostId: string): boolean {
  return pendingRestore.has(hostId)
}

/** Consumes the request; resolves to the workspace to reopen, if one was recorded. */
export async function takeSessionRestore(hostId: string): Promise<string | null> {
  if (!pendingRestore.delete(hostId)) {
    return null
  }
  const map = readLastSessionByHost(await AsyncStorage.getItem(LAST_SESSION_BY_HOST_STORAGE_KEY))
  return map[hostId] ?? null
}
