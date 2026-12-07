import { useCallback } from 'react'
import type { UseMobileDictationResult } from '../hooks/use-mobile-dictation'
import { requestDictationSubmit } from './live-dictation-delivery'

export type DictationRouteContext = {
  readonly handle: string | null
  readonly liveInputEnabled: boolean
} | null

type Options = {
  dictation: UseMobileDictationResult
  activeHandle: string | null
  liveInputTerminalHandles: ReadonlySet<string>
  /** Where the transcript goes, captured at start so a tab switch mid-dictation cannot redirect it. */
  routeContextRef: { current: DictationRouteContext }
  onStartError: (message: string) => void
}

/** The mic's gestures for every surface: toggle (tap starts, next tap stops) and hold (press, release). */
export function useDictationControls(options: Options) {
  const { dictation, activeHandle, liveInputTerminalHandles, routeContextRef, onStartError } =
    options

  const startDictation = useCallback(() => {
    const routeContext = activeHandle
      ? { handle: activeHandle, liveInputEnabled: liveInputTerminalHandles.has(activeHandle) }
      : null
    routeContextRef.current = routeContext
    void dictation.start().catch((err: unknown) => {
      if (routeContextRef.current === routeContext) {
        routeContextRef.current = null
      }
      requestDictationSubmit(false)
      onStartError(err instanceof Error ? err.message : String(err))
    })
  }, [activeHandle, dictation, liveInputTerminalHandles, onStartError, routeContextRef])

  const cancelDictation = useCallback(() => {
    routeContextRef.current = null
    requestDictationSubmit(false)
    void dictation.cancel()
  }, [dictation, routeContextRef])

  // Toggle mode: one tap starts, the next stops; long-press cancels mid-record.
  const handleDictationToggle = useCallback(() => {
    if (dictation.isProcessing) {
      cancelDictation()
    } else if (dictation.isStarting) {
      return
    } else if (dictation.isRecording) {
      void dictation.stop()
    } else {
      startDictation()
    }
  }, [cancelDictation, dictation, startDictation])

  // Hold mode: press starts, release stops — like a walkie-talkie.
  const handleDictationPressIn = useCallback(() => {
    if (!dictation.isStarting && !dictation.isRecording && !dictation.isProcessing) {
      startDictation()
    }
  }, [dictation, startDictation])

  const handleDictationPressOut = useCallback(() => {
    if (dictation.isRecording) {
      void dictation.stop()
    } else if (dictation.isStarting) {
      // Released before recording began: cancel so we don't leave a live mic.
      cancelDictation()
    }
  }, [cancelDictation, dictation])

  return {
    cancelDictation,
    handleDictationToggle,
    handleDictationPressIn,
    handleDictationPressOut
  }
}
