import * as Clipboard from 'expo-clipboard'
import { isDictationAutoSendEnabled } from '../dictation/dictation-auto-send'

let deliveriesInFlight = 0
const waiting = new Set<number>()
const discarded = new Set<number>()
let deliveriesStarted = 0
// One at a time, so two auto-sends can never reach the terminal as text, text, Enter, Enter.
let deliveryQueue: Promise<void> = Promise.resolve()
type DeliveredListener = (sent: boolean, deliveryNumber: number, submitted: boolean) => void
const deliveredListeners = new Set<DeliveredListener>()

/** How many deliveries have started; a delivery whose number is higher started after this moment. */
export function liveDictationDeliveriesStarted(): number {
  return deliveriesStarted
}

/** The text of a finished dictation may still be on its way to the terminal. */
export function isLiveDictationDeliveryInFlight(): boolean {
  return deliveriesInFlight > 0
}

/** The user threw a recording away: its transcripts not yet sent (numbered after `afterNumber`) are dropped. */
export function discardLiveDictationsAfter(afterNumber: number): void {
  for (const number of waiting) {
    if (number > afterNumber) {
      discarded.add(number)
    }
  }
}

export function onLiveDictationDelivered(listener: DeliveredListener): () => void {
  deliveredListeners.add(listener)
  return () => {
    deliveredListeners.delete(listener)
  }
}

type LiveDictationDelivery = {
  text: string
  /** What goes on the clipboard if the terminal cannot take it: the transcript without any marker. */
  clipboardText?: string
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
  waiting.add(deliveryNumber)
  const run = deliveryQueue.then(() => deliverInTurn(delivery, deliveryNumber))
  deliveryQueue = run.catch(() => undefined)
  return run
}

async function deliverInTurn(
  delivery: LiveDictationDelivery,
  deliveryNumber: number
): Promise<void> {
  const { text, handle } = delivery
  // Read once, so the action and the message always agree.
  const submit = isDictationAutoSendEnabled()
  let sent = false
  let wasDiscarded = false
  let flushed = false
  try {
    // Checked before and after the flush: a discarded transcript must not touch the terminal at all.
    flushed =
      !discarded.has(deliveryNumber) &&
      handle !== null &&
      (await delivery.flushPendingInput(handle).catch(() => false))
    wasDiscarded = discarded.has(deliveryNumber)
    waiting.delete(deliveryNumber)
    sent =
      flushed &&
      handle !== null &&
      !wasDiscarded &&
      (await delivery.send(handle, text, submit).catch(() => false))
    let message: string
    let failed = false
    if (wasDiscarded) {
      message = 'Dictation discarded'
    } else if (sent) {
      message = submit ? 'Dictation sent' : 'Dictation inserted'
    } else {
      failed = true
      const copied = await Clipboard.setStringAsync(delivery.clipboardText ?? text).then(
        () => true,
        () => false
      )
      // After an attempted send the host may have typed the text before the reply was lost.
      const verdict = flushed ? 'Not confirmed' : 'Not sent'
      message = copied
        ? `${verdict}: dictation copied to the clipboard`
        : `${verdict}, and the clipboard copy failed`
    }
    try {
      delivery.notify(message, failed)
    } catch {
      // A failed toast must not skip the listeners below.
    }
  } finally {
    waiting.delete(deliveryNumber)
    discarded.delete(deliveryNumber)
    // Off the count before listeners run, so they see whether any other delivery is still under way.
    deliveriesInFlight -= 1
  }
  for (const listener of deliveredListeners) {
    try {
      listener(sent, deliveryNumber, submit)
    } catch {
      // Feedback must never turn a delivered transcript into a failure.
    }
  }
}
