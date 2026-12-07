import * as Clipboard from 'expo-clipboard'
import { isDictationAutoSendEnabled } from '../dictation/dictation-auto-send'

let deliveriesInFlight = 0
let discardGeneration = 0
let deliveriesStarted = 0
// One at a time, so two auto-sends can never reach the terminal as text, text, Enter, Enter.
let deliveryQueue: Promise<void> = Promise.resolve()
const deliveredListeners = new Set<(sent: boolean, deliveryNumber: number) => void>()

/** How many deliveries have started; a delivery whose number is higher started after this moment. */
export function liveDictationDeliveriesStarted(): number {
  return deliveriesStarted
}

/** The text of a finished dictation may still be on its way to the terminal. */
export function isLiveDictationDeliveryInFlight(): boolean {
  return deliveriesInFlight > 0
}

/** The user threw the dictation away: transcripts not yet sent are dropped, not typed. */
export function discardPendingLiveDictations(): void {
  discardGeneration += 1
}

export function onLiveDictationDelivered(
  listener: (sent: boolean, deliveryNumber: number) => void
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
  /** `enter` asks the host to press Enter after the text as one ordered action, once the text is ingested. */
  send: (handle: string, text: string, enter: boolean) => Promise<boolean>
  notify: (message: string, failed: boolean) => void
}

/** Types a transcript into the live terminal; one the terminal could not take is copied, never dropped. */
export function deliverLiveDictation(delivery: LiveDictationDelivery): Promise<void> {
  deliveriesStarted += 1
  const deliveryNumber = deliveriesStarted
  deliveriesInFlight += 1
  const generation = discardGeneration
  const run = deliveryQueue.then(() => deliverInTurn(delivery, deliveryNumber, generation))
  deliveryQueue = run.catch(() => undefined)
  return run
}

async function deliverInTurn(
  delivery: LiveDictationDelivery,
  deliveryNumber: number,
  generation: number
): Promise<void> {
  const { text, handle } = delivery
  // Read once, so the action and the message always agree.
  const submit = isDictationAutoSendEnabled()
  let sent = false
  let discarded = false
  try {
    const flushed = handle !== null && (await delivery.flushPendingInput(handle))
    discarded = generation !== discardGeneration
    sent = flushed && !discarded && (await delivery.send(handle, text, submit))
    if (discarded) {
      delivery.notify('Dictation discarded', false)
    } else if (sent) {
      delivery.notify(submit ? 'Dictation sent' : 'Dictation inserted', false)
    } else {
      await Clipboard.setStringAsync(text).catch(() => undefined)
      // The host may have typed the text before the reply was lost: check the prompt before pasting.
      delivery.notify('Not confirmed: dictation copied to the clipboard', true)
    }
  } finally {
    // Off the count before listeners run, so they see whether any other delivery is still under way.
    deliveriesInFlight -= 1
  }
  for (const listener of deliveredListeners) {
    try {
      listener(sent, deliveryNumber)
    } catch {
      // Feedback must never turn a delivered transcript into a failure.
    }
  }
}
