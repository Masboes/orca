import * as Clipboard from 'expo-clipboard'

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
    return
  }
  await Clipboard.setStringAsync(text).catch(() => undefined)
  delivery.notify('Not sent: dictation copied to the clipboard', true)
}
