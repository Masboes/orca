import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react'
import { triggerSuccess } from '../../platform/haptics'
import {
  discardLiveDictationsAfter,
  isLiveDictationDeliveryInFlight,
  liveDictationDeliveriesStarted,
  onLiveDictationDelivered
} from '../live-dictation-delivery'

type PadState = { open: boolean; profile: 'dictation' | 'arrows'; busy: boolean }

/**
 * After a delivery: a short checkmark, or with "Send after dictation" the pad closes. Only the delivery of a
 * recording made in the current opening may close it, so a late reply never hides a reopened pad.
 */
export function usePadDeliveryFeedback(
  live: MutableRefObject<PadState>,
  openingRef: MutableRefObject<number>,
  isRecording: boolean,
  hide: () => void
): { inserted: boolean; discardCurrentRecording: () => void } {
  const [inserted, setInserted] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const recordingOpeningRef = useRef(-1)
  // Deliveries that started before the last recording belong to an older one and never close the pad.
  const deliveriesBeforeRecordingRef = useRef(0)
  useEffect(() => {
    if (isRecording) {
      recordingOpeningRef.current = openingRef.current
      deliveriesBeforeRecordingRef.current = liveDictationDeliveriesStarted()
    }
  }, [isRecording, openingRef])

  useEffect(
    () =>
      onLiveDictationDelivered((sent, deliveryNumber, submitted) => {
        const pad = live.current
        if (!sent || !pad.open) {
          return
        }
        if (
          submitted &&
          pad.profile === 'dictation' &&
          openingRef.current === recordingOpeningRef.current &&
          deliveryNumber > deliveriesBeforeRecordingRef.current &&
          !pad.busy &&
          !isLiveDictationDeliveryInFlight()
        ) {
          hide()
          return
        }
        triggerSuccess()
        setInserted(true)
        if (timerRef.current) {
          clearTimeout(timerRef.current)
        }
        timerRef.current = setTimeout(() => setInserted(false), 900)
      }),
    [hide, live, openingRef]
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
