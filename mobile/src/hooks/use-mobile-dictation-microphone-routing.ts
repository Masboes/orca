import { useEffect } from 'react'
import { addExpoTwoWayAudioEventListener, toggleRecording } from '@orca/expo-two-way-audio'
import { enqueueMobileDictationAudioChunk } from './mobile-dictation-audio-chunk'
import type { MobileDictationPendingAudioBudget } from './mobile-dictation-pending-audio-budget'
import type { ElevenLabsRecording } from '../dictation/elevenlabs-recording'
import type { RpcClient } from '../transport/rpc-client'

type Ref<T> = { current: T }

export type MobileDictationMicrophoneRefs = {
  clientRef: Ref<RpcClient | null>
  activeIdRef: Ref<string | null>
  enabledRef: Ref<boolean>
  acceptingChunksRef: Ref<boolean>
  finishingIdRef: Ref<string | null>
  localRecordingRef: Ref<ElevenLabsRecording | null>
  stopRef: Ref<() => Promise<void>>
  pendingChunksRef: Ref<Set<Promise<void>>>
  pendingAudioBudgetRef: Ref<MobileDictationPendingAudioBudget>
}

/** Routes each microphone chunk: into the phone-side ElevenLabs recording, or onto the desktop upload queue. */
export function useMobileDictationMicrophoneRouting(
  refs: MobileDictationMicrophoneRefs,
  failActiveDictation: (dictationId: string, err: unknown) => void
): void {
  const {
    clientRef,
    activeIdRef,
    enabledRef,
    acceptingChunksRef,
    finishingIdRef,
    localRecordingRef,
    stopRef,
    pendingChunksRef,
    pendingAudioBudgetRef
  } = refs
  useEffect(() => {
    // Microphone events are a hot path; reuse this wiring instead of allocating
    // a queue object and release predicate for every audio chunk.
    const audioChunkQueue = {
      pendingChunks: pendingChunksRef.current,
      pendingAudioBudget: pendingAudioBudgetRef.current,
      shouldReleaseBudget: (id: string) =>
        activeIdRef.current === id || finishingIdRef.current === id,
      failActiveDictation
    }
    const sub = addExpoTwoWayAudioEventListener('onMicrophoneData', (event) => {
      const client = clientRef.current
      const dictationId = activeIdRef.current
      const local = localRecordingRef.current
      // A phone-side recording survives a desktop disconnect; ElevenLabs does not need the host.
      if (
        !client ||
        !dictationId ||
        (!enabledRef.current && !local) ||
        !acceptingChunksRef.current
      ) {
        return
      }
      if (local) {
        if (!local.append(event.data)) {
          void stopRef.current()
        }
        return
      }
      enqueueMobileDictationAudioChunk(client, dictationId, event, audioChunkQueue)
    })
    return () => sub.remove()
  }, [
    acceptingChunksRef,
    activeIdRef,
    clientRef,
    enabledRef,
    failActiveDictation,
    finishingIdRef,
    localRecordingRef,
    pendingAudioBudgetRef,
    pendingChunksRef,
    stopRef
  ])
}

/** A throwing native start counts as a failed start, so the caller's cleanup runs either way. */
export function startMicrophone(): boolean {
  try {
    return toggleRecording(true)
  } catch {
    return false
  }
}
