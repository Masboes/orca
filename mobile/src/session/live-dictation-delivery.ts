import * as Clipboard from 'expo-clipboard'

// Enter pressed on the pad while a dictation runs: the delivery that types its text sends Enter right after it,
// to the same terminal, so nothing has to match a later acknowledgement.
// Each delivery gets a sequence number; a request names the first delivery it may submit, so an older delivery
// still in flight can never take the Enter meant for a newer dictation.
let nextDeliverySeq = 1
let submitFromSeq: number | null = null
let deliveriesInFlight = 0
const deliveredListeners = new Set<(sent: boolean) => void>()

/**
 * 'next': the dictation still recording or transcribing (its delivery has not started).
 * 'latest': the delivery already typing the most recent text. false: forget any request.
 */
export function requestDictationSubmit(target: 'next' | 'latest' | false): void {
  submitFromSeq =
    target === false ? null : target === 'next' ? nextDeliverySeq : nextDeliverySeq - 1
}

/** The text of a finished dictation may still be on its way to the terminal. */
export function isLiveDictationDeliveryInFlight(): boolean {
  return deliveriesInFlight > 0
}

function takeSubmitRequest(seq: number): boolean {
  if (submitFromSeq === null || seq < submitFromSeq) {
    return false
  }
  submitFromSeq = null
  return true
}

export function onLiveDictationDelivered(listener: (sent: boolean) => void): () => void {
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
  deliveriesInFlight += 1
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
      listener(done)
    }
  } finally {
    deliveriesInFlight -= 1
  }
}
