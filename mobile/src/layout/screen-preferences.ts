import { createStoredPreference } from '../storage/stored-preference'

// Hides only Android's gesture line, keeping the status bar (and so the camera cutout) covered. Off by default.
const gestureLine = createStoredPreference('orca:hide-gesture-line', false, (raw) => raw === 'true')
export const useHideGestureLine = gestureLine.use
export const loadHideGestureLine = gestureLine.load
export const setHideGestureLine = gestureLine.set

// On by default: the screen stays on while an agent in the open orca is working.
const awake = createStoredPreference('orca:awake-while-agent-works', true, (raw) => raw === 'true')
export const useAwakeWhileAgentWorks = awake.use
export const loadAwakeWhileAgentWorks = awake.load
export const setAwakeWhileAgentWorks = awake.set
