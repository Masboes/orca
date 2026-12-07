import * as Clipboard from 'expo-clipboard'

// Enter pressed on the pad while a dictation runs: the delivery that types its text sends Enter right after it,
// to the same terminal, so nothing has to match a later acknowledgement.
let submitRequested = false
let deliveriesInFlight = 0
const deliveredListeners = new Set<(sent: boolean) => void>()

export function requestDictationSubmit(on: boolean): void {
  submitRequested = on
}

/** The text of a finished dictation may still be on its way to the terminal. */
export function isLiveDictationDeliveryInFlight(): boolean {
  return deliveriesInFlight > 0
}

function takeSubmitRequest(): boolean {
  const requested = submitRequested
  submitRequested = false
  return requested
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
  deliveriesInFlight += 1
  try {
    const sent =
      handle !== null &&
      (await delivery.flushPendingInput(handle)) &&
      (await delivery.send(handle, text))
    if (sent) {
      // Read after the text went out, so an Enter pressed while it was in flight still follows it.
      if (takeSubmitRequest()) {
        await delivery.sendEnter(handle)
      }
      delivery.notify('Dictation inserted', false)
    } else {
      requestDictationSubmit(false)
      await Clipboard.setStringAsync(text).catch(() => undefined)
      delivery.notify('Not sent: dictation copied to the clipboard', true)
    }
    for (const listener of deliveredListeners) {
      listener(sent)
    }
  } finally {
    deliveriesInFlight -= 1
  }
}
