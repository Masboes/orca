import { AppState } from 'react-native'
import { tearDown } from '@orca/expo-two-way-audio'

// The audio engine outlives one session screen: building it (call mode, audio focus, routing) cost the first
// dictation after every orca switch 150-400 ms. It goes once no screen has used it for 10 s, or at once when
// the app leaves the foreground with no screen using it.
const IDLE_TEARDOWN_MS = 10_000
let users = 0
let idleTimer: ReturnType<typeof setTimeout> | null = null
let appStateWatched = false

function clearIdleTimer(): void {
  if (idleTimer) {
    clearTimeout(idleTimer)
    idleTimer = null
  }
}

function watchAppState(): void {
  if (appStateWatched) {
    return
  }
  appStateWatched = true
  AppState.addEventListener('change', (state) => {
    if (state === 'background' && users === 0) {
      clearIdleTimer()
      void tearDown()
    }
  })
}

/** After a start that went stale mid-initialize: an engine built with no screen left must not linger. */
export function tearDownDictationEngineIfUnused(): void {
  if (users === 0 && !idleTimer) {
    void tearDown()
  }
}

/** Keeps the engine while the caller is mounted; returns the release. */
export function retainDictationEngine(): () => void {
  users += 1
  clearIdleTimer()
  watchAppState()
  let released = false
  return () => {
    if (released) {
      return
    }
    released = true
    users = Math.max(0, users - 1)
    if (users > 0) {
      return
    }
    clearIdleTimer()
    idleTimer = setTimeout(() => {
      idleTimer = null
      if (users === 0) {
        void tearDown()
      }
    }, IDLE_TEARDOWN_MS)
  }
}
