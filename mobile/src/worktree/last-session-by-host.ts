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

// In memory after the first load, so a restore decides at once: an async read would leave a gap in which
// the user's own choice (Back, another workspace) could be overridden by the old one.
let cache: Record<string, string> | null = null
let loading: Promise<void> | null = null

export function loadLastSessions(): Promise<void> {
  loading ??= AsyncStorage.getItem(LAST_SESSION_BY_HOST_STORAGE_KEY)
    .then((raw) => {
      cache = { ...readLastSessionByHost(raw), ...cache }
    })
    .catch(() => {
      cache ??= {}
    })
  return loading
}

/** Records an opened workspace: the app-wide last visit and this server's last session. */
export function rememberVisitedWorktree(hostId: string, worktreeId: string): void {
  // A workspace the user opened is the destination; a pending restore must not replace it.
  pendingRestore.delete(hostId)
  void AsyncStorage.setItem(
    LAST_VISITED_WORKTREE_STORAGE_KEY,
    JSON.stringify({ hostId, worktreeId })
  ).catch(() => {})
  cache = { ...cache, [hostId]: worktreeId }
  void loadLastSessions().then(() => {
    cache = { ...cache, [hostId]: worktreeId }
    void AsyncStorage.setItem(LAST_SESSION_BY_HOST_STORAGE_KEY, JSON.stringify(cache)).catch(
      () => {}
    )
  })
}

// Servers whose page should reopen the last session: set by a server switch and the launch auto-open,
// never by Back. A request waits for the server's list to hold the workspace, but only briefly, so a
// late list cannot pull the user out of where they went meanwhile.
const RESTORE_WINDOW_MS = 6000
const pendingRestore = new Map<string, number>()

export function requestSessionRestore(hostId: string): void {
  pendingRestore.set(hostId, Date.now() + RESTORE_WINDOW_MS)
}

/** The workspace to reopen for this server, if a live request and a record exist; does not consume. */
export function pendingSessionRestore(hostId: string, now = Date.now()): string | null {
  const until = pendingRestore.get(hostId)
  if (until === undefined) {
    return null
  }
  if (now > until || !cache) {
    if (now > until) {
      pendingRestore.delete(hostId)
    }
    return null
  }
  const worktreeId = cache[hostId]
  if (!worktreeId) {
    pendingRestore.delete(hostId)
    return null
  }
  return worktreeId
}

export function consumeSessionRestore(hostId: string): void {
  pendingRestore.delete(hostId)
}
