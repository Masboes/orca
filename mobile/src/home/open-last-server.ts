import { createStoredPreference } from '../storage/stored-preference'
import {
  selectConnectableHostProfiles,
  sortHostsByLastConnected
} from '../transport/host-catalog-selection'
import type { HostCatalogEntry } from '../transport/types'

// On by default: the app starts in the server used last, so the home page (all servers) is skipped.
const openLastServer = createStoredPreference(
  'orca:open-last-server',
  true,
  (raw) => raw === 'true'
)
export const useOpenLastServer = openLastServer.use
export const loadOpenLastServer = openLastServer.load
export const setOpenLastServer = openLastServer.set

// Once per app run: going back to the home page later must not bounce into a server again.
let launchHandled = false

/** A server route opened (deep link, notification, a tap): the launch has a destination, so never auto-open. */
export function markLaunchHandled(): void {
  launchHandled = true
}

/** The server to open at launch, or null (already handled, switched off, or no paired server). */
export async function takeLaunchServer(
  catalog: readonly HostCatalogEntry[]
): Promise<string | null> {
  if (launchHandled) {
    return null
  }
  launchHandled = true
  if (!(await openLastServer.load().then(openLastServer.get))) {
    return null
  }
  return sortHostsByLastConnected(selectConnectableHostProfiles(catalog))[0]?.id ?? null
}
