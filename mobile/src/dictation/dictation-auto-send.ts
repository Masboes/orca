import { createStoredPreference } from '../storage/stored-preference'

// Off by default: Enter right after a dictation's text lands in the terminal, so talking is enough to send.
const autoSend = createStoredPreference('orca:dictation-auto-send', false, (raw) => raw === 'true')

export const isDictationAutoSendEnabled = autoSend.get
export const useDictationAutoSend = autoSend.use
export const loadDictationAutoSend = autoSend.load
export const setDictationAutoSend = autoSend.set
