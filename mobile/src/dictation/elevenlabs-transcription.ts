// ElevenLabs Scribe speech-to-text, called from the phone with the user's own key. No React Native imports, so
// node tests can drive it with fakes.
export const ELEVENLABS_STT_URL = 'https://api.elevenlabs.io/v1/speech-to-text'
export const ELEVENLABS_STT_MODEL = 'scribe_v3'
const TRANSCRIBE_TIMEOUT_MS = 60_000

export type ElevenLabsDictationLanguage = 'auto' | 'nl+en' | 'en+nl'

/** A form part that points at a file the platform uploads (React Native's FormData file shape). */
export type UploadFilePart = { uri: string; name: string; type: string }

type TranscribeOptions = {
  apiKey: string
  language: ElevenLabsDictationLanguage
  // 16-bit little-endian mono PCM at 16 kHz, the app's recording format, uploaded as a file.
  audio: UploadFilePart
  fetchImpl?: (url: string, init: RequestInit) => Promise<Response>
  createForm?: () => FormData
}

export function elevenLabsFormFields(language: ElevenLabsDictationLanguage): [string, string][] {
  const fields: [string, string][] = [
    ['model_id', ELEVENLABS_STT_MODEL],
    ['file_format', 'pcm_s16le_16'],
    // Wispr-style cleanup: no filler words, false starts or non-speech sounds.
    ['no_verbatim', 'true'],
    ['tag_audio_events', 'false']
  ]
  if (language !== 'auto') {
    const [primary, secondary] = language.split('+')
    fields.push(['language_code', primary!], ['secondary_language_codes', secondary!])
  }
  return fields
}

export async function transcribeWithElevenLabs(options: TranscribeOptions): Promise<string> {
  const form = options.createForm ? options.createForm() : new FormData()
  for (const [name, value] of elevenLabsFormFields(options.language)) {
    form.append(name, value)
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: React Native's FormData uploads a { uri, name, type } part as a file; the DOM type only names Blob.
  form.append('file', options.audio as unknown as Blob)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS)
  const doFetch = options.fetchImpl ?? ((url: string, init: RequestInit) => fetch(url, init))
  let response: Response
  try {
    response = await doFetch(ELEVENLABS_STT_URL, {
      method: 'POST',
      headers: { 'xi-api-key': options.apiKey },
      body: form,
      signal: controller.signal
    })
  } catch {
    throw new Error(
      controller.signal.aborted
        ? 'ElevenLabs took too long to answer.'
        : 'Could not reach ElevenLabs. Check the connection.'
    )
  } finally {
    clearTimeout(timer)
  }
  // Messages never include the key or the response body, which can echo request details.
  if (response.status === 401 || response.status === 403) {
    throw new Error('ElevenLabs refused the API key. Check it in Settings → Voice.')
  }
  if (response.status === 429) {
    throw new Error('ElevenLabs rate limit or quota reached.')
  }
  if (!response.ok) {
    throw new Error(`ElevenLabs transcription failed (HTTP ${response.status}).`)
  }
  const body: unknown = await response.json().catch(() => null)
  const text =
    body && typeof body === 'object' && 'text' in body && typeof body.text === 'string'
      ? body.text
      : ''
  return text.trim()
}
