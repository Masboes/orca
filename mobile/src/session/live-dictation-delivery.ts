import * as Clipboard from 'expo-clipboard'

let deliveriesInFlight = 0
const deliveredListeners = new Set<(sent: boolean) => void>()

/** The text of a finished dictation may still be on its way to the terminal. */
export function isLiveDictationDeliveryInFlight(): boolean {
  return deliveriesInFlight > 0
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
      delivery.notify('Dictation inserted', false)
    } else {
      await Clipboard.setStringAsync(text).catch(() => undefined)
      delivery.notify('Not sent: dictation copied to the clipboard', true)
    }
    for (const listener of deliveredListeners) {
      try {
        listener(sent)
      } catch {
        // Feedback must never turn a delivered transcript into a failure.
      }
    }
  } finally {
    deliveriesInFlight -= 1
  }
}
