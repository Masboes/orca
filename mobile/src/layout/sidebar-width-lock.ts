import { createStoredPreference } from '../storage/stored-preference'

// Off by default. On: the sidebar's drag edge is gone, so its width cannot change by accident.
const sidebarWidthLock = createStoredPreference(
  'orca:sidebar-width-locked',
  false,
  (raw) => raw === 'true'
)
export const useSidebarWidthLocked = sidebarWidthLock.use
export const loadSidebarWidthLocked = sidebarWidthLock.load
export const setSidebarWidthLocked = sidebarWidthLock.set
