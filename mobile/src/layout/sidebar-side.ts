import { createContext, useContext } from 'react'
import { createStoredPreference } from '../storage/stored-preference'

// Off by default. On: the docked host sidebar sits on the right, under the Fold's inner camera, so the
// terminal on the left can use the top edge in full screen.
const sidebarOnRight = createStoredPreference(
  'orca:sidebar-on-right',
  false,
  (raw) => raw === 'true'
)
export const useSidebarOnRight = sidebarOnRight.use
export const loadSidebarOnRight = sidebarOnRight.load
export const setSidebarOnRight = sidebarOnRight.set

/** True while the host layout shows the sidebar docked on the right of the detail pane. */
export const SidebarDockedRightContext = createContext(false)
export function useSidebarDockedRight(): boolean {
  return useContext(SidebarDockedRightContext)
}
