import { createStoredPreference } from '../storage/stored-preference'

// On by default: a dictated message starts with this marker, so Claude knows names and odd words may be
// mistranscribed. Plain text, so it needs no instructions on any server.
export const DICTATION_MARKER = '[dictated]'

const marker = createStoredPreference('orca:dictation-marker', true, (raw) => raw === 'true')
export const useDictationMarker = marker.use
export const loadDictationMarker = marker.load
export const setDictationMarker = marker.set

/** The transcript with the marker in front, when the marker is on and there is text. */
export function markDictatedText(text: string, enabled = marker.get()): string {
  const trimmed = text.trim()
  return enabled && trimmed ? `${DICTATION_MARKER} ${trimmed}` : text
}
