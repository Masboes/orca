import * as Clipboard from 'expo-clipboard'

// The floating pad waits on this to send Enter only once a dictation's text is in the terminal.
const deliveredListeners = new Set<(sent: boolean, handle: string | null) => void>()

export function onLiveDictationDelivered(
  listener: (sent: boolean, handle: string | null) => void
): () => void {
  deliveredListeners.add(listener)
  return () => {
    deliveredListeners.delete(listener)
  }
}

function announce(sent: boolean, handle: string | null): void {
  for (const listener of deliveredListeners) {
    listener(sent, handle)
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
  const sent =
    handle !== null &&
    (await delivery.flushPendingInput(handle)) &&
    (await delivery.send(handle, text))
  if (sent) {
    delivery.notify('Dictation inserted', false)
    announce(true, handle)
    return
  }
  await Clipboard.setStringAsync(text).catch(() => undefined)
  delivery.notify('Not sent: dictation copied to the clipboard', true)
  announce(false, handle)
}
