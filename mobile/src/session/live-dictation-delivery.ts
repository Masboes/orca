import * as Clipboard from 'expo-clipboard'

// Enter pressed on the pad while a dictation runs: the delivery that types its text sends Enter right after it,
// to the same terminal, so nothing has to match a later acknowledgement.
// Each delivery gets a sequence number, and a request names exactly one delivery: only that one may submit
// it or clear it, so overlapping deliveries can never take each other's Enter.
let nextDeliverySeq = 1
let submitTarget: number | null = null
const inFlight = new Set<number>()
const deliveredListeners = new Set<(done: boolean, seq: number) => void>()

/**
 * 'next': the dictation still recording or transcribing (its delivery has not started).
 * 'latest': the newest delivery still typing its text. false: forget any request.
 * Returns the targeted delivery, or null when there is none ('latest' with nothing in flight).
 */
export function requestDictationSubmit(target: 'next' | 'latest' | false): number | null {
  submitTarget =
    target === false
      ? null
      : target === 'next'
        ? nextDeliverySeq
        : inFlight.size > 0
          ? Math.max(...inFlight)
          : null
  return submitTarget
}

/** The text of a finished dictation may still be on its way to the terminal. */
export function isLiveDictationDeliveryInFlight(): boolean {
  return inFlight.size > 0
}

function takeSubmitRequest(seq: number): boolean {
  if (submitTarget !== seq) {
    return false
  }
  submitTarget = null
  return true
}

export function onLiveDictationDelivered(
  listener: (done: boolean, seq: number) => void
): () => void {
  deliveredListeners.add(listener)
  return () => {
    deliveredListeners.delete(listener)
  }
}

type LiveDictationDelivery = {
  text: string
  handle: string | null
  flushPendingInput: (handle: string) => Promise<boolean>
  send: (handle: string, text: string) => Promise<boolean>
  sendEnter: (handle: string) => Promise<boolean>
  notify: (message: string, failed: boolean) => void
}

/** Types a transcript into the live terminal; one the terminal could not take is copied, never dropped. */
export async function deliverLiveDictation(delivery: LiveDictationDelivery): Promise<void> {
  const { text, handle } = delivery
  const seq = nextDeliverySeq++
  inFlight.add(seq)
  try {
    const sent =
      handle !== null &&
      (await delivery.flushPendingInput(handle)) &&
      (await delivery.send(handle, text))
    let done = sent
    if (sent) {
      // Read after the text went out, so an Enter pressed while it was in flight still follows it.
      if (takeSubmitRequest(seq) && !(await delivery.sendEnter(handle))) {
        done = false
        delivery.notify('Text inserted, but Enter was not sent', true)
      } else {
        delivery.notify('Dictation inserted', false)
      }
    } else {
      await Clipboard.setStringAsync(text).catch(() => undefined)
      delivery.notify('Not sent: dictation copied to the clipboard', true)
    }
    if (!sent) {
      // Also drops an Enter pressed while the clipboard copy ran: it belonged to this failed delivery.
      takeSubmitRequest(seq)
    }
    for (const listener of deliveredListeners) {
      listener(done, seq)
    }
  } finally {
    inFlight.delete(seq)
  }
}
