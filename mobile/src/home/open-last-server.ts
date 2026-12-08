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
// Set when the launch got another destination (deep link, notification, pairing), also mid-lookup.
let destinationOpened = false

/** The launch has a destination of its own, so never auto-open. */
export function markLaunchHandled(): void {
  launchHandled = true
  destinationOpened = true
}

/** True once another destination opened; checked again right before the auto-open push. */
export function launchDestinationOpened(): boolean {
  return destinationOpened
}

/** The server to open at launch, or null (already handled, switched off, or no paired server). */
export async function takeLaunchServer(
  catalog: readonly HostCatalogEntry[]
): Promise<string | null> {
  if (launchHandled) {
    return null
  }
  launchHandled = true
  if (destinationOpened || !(await openLastServer.load().then(openLastServer.get))) {
    return null
  }
  return sortHostsByLastConnected(selectConnectableHostProfiles(catalog))[0]?.id ?? null
}
