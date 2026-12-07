import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import { triggerSuccess } from '../../platform/haptics'
import {
  discardLiveDictationsAfter,
  liveDictationDeliveriesStarted,
  onLiveDictationDelivered
} from '../live-dictation-delivery'

/**
 * A short checkmark after each delivery while the pad is open, and the discard for the recording in progress:
 * it drops only deliveries that started after this recording was started, never an older transcript.
 */
export function usePadDeliveryFeedback(
  openRef: MutableRefObject<{ open: boolean }>,
  micActive: boolean
): { inserted: boolean; discardCurrentRecording: () => void } {
  const [inserted, setInserted] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const deliveriesBeforeRecordingRef = useRef(0)
  useEffect(() => {
    if (micActive) {
      deliveriesBeforeRecordingRef.current = liveDictationDeliveriesStarted()
    }
  }, [micActive])

  useEffect(
    () =>
      onLiveDictationDelivered((sent) => {
        if (!sent || !openRef.current.open) {
          return
        }
        triggerSuccess()
        setInserted(true)
        if (timerRef.current) {
          clearTimeout(timerRef.current)
        }
        timerRef.current = setTimeout(() => setInserted(false), 900)
      }),
    [openRef]
  )
  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    },
    []
  )
  const discardCurrentRecording = useCallback(
    () => discardLiveDictationsAfter(deliveriesBeforeRecordingRef.current),
    []
  )
  return { inserted, discardCurrentRecording }
}
