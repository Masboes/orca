import { postCloudTranscription, type FetchImpl } from './cloud-transcription-request'
import {
  cloudDictationLanguageCodes,
  type CloudDictationLanguage
} from './cloud-dictation-language'
// ElevenLabs Scribe speech-to-text, called from the phone with the user's own key. No React Native imports, so
// node tests can drive it with fakes.
export const ELEVENLABS_STT_URL = 'https://api.elevenlabs.io/v1/speech-to-text'
export const ELEVENLABS_STT_MODEL = 'scribe_v3'

/** A form part that points at a file the platform uploads (React Native's FormData file shape). */
export type UploadFilePart = { uri: string; name: string; type: string }

type TranscribeOptions = {
  apiKey: string
  language: CloudDictationLanguage
  // 16-bit little-endian mono PCM at 16 kHz, the app's recording format, uploaded as a file.
  audio: UploadFilePart
  audioBytes?: number
  /** Cancel, interruption or teardown aborts the upload. */
  signal?: AbortSignal
  fetchImpl?: FetchImpl
  createForm?: () => FormData
}

export function elevenLabsFormFields(language: CloudDictationLanguage): [string, string][] {
  const fields: [string, string][] = [
    ['model_id', ELEVENLABS_STT_MODEL],
    ['file_format', 'pcm_s16le_16'],
    // Wispr-style cleanup: no filler words, false starts or non-speech sounds.
    ['no_verbatim', 'true'],
    ['tag_audio_events', 'false']
  ]
  const codes = cloudDictationLanguageCodes(language)
  if (codes) {
    fields.push(['language_code', codes[0]!], ['secondary_language_codes', codes[1]!])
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
  return postCloudTranscription({
    provider: 'ElevenLabs',
    url: ELEVENLABS_STT_URL,
    headers: { 'xi-api-key': options.apiKey },
    form,
    audioBytes: options.audioBytes,
    signal: options.signal,
    fetchImpl: options.fetchImpl
  })
}
