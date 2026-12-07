import { postCloudTranscription, type FetchImpl } from './cloud-transcription-request'
import {
  cloudDictationLanguageCodes,
  type CloudDictationLanguage
} from './cloud-dictation-language'
import type { UploadFilePart } from './elevenlabs-transcription'

// OpenAI GPT-Transcribe speech-to-text, called from the phone with the user's own key. No React Native imports,
// so node tests can drive it with fakes.
export const OPENAI_STT_URL = 'https://api.openai.com/v1/audio/transcriptions'
export const OPENAI_STT_MODEL = 'gpt-transcribe'

type TranscribeOptions = {
  apiKey: string
  language: CloudDictationLanguage
  /** A WAV file (16 kHz 16-bit mono): OpenAI needs a container format, not raw PCM. */
  audio: UploadFilePart
  audioBytes?: number
  signal?: AbortSignal
  fetchImpl?: FetchImpl
  createForm?: () => FormData
}

export function openAIFormFields(language: CloudDictationLanguage): [string, string][] {
  // Verbatim by design: no prompt or cleanup, the most literal rendition of what was said.
  const fields: [string, string][] = [['model', OPENAI_STT_MODEL]]
  for (const code of cloudDictationLanguageCodes(language) ?? []) {
    fields.push(['languages[]', code])
  }
  return fields
}

/** A 44-byte RIFF/WAVE header for 16 kHz, 16-bit, mono PCM of `dataBytes` bytes. */
export function wavHeader(dataBytes: number): Uint8Array {
  const header = new Uint8Array(44)
  const view = new DataView(header.buffer)
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) {
      header[offset + i] = text.charCodeAt(i)
    }
  }
  const sampleRate = 16_000
  ascii(0, 'RIFF')
  view.setUint32(4, 36 + dataBytes, true)
  ascii(8, 'WAVE')
  ascii(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true) // byte rate
  view.setUint16(32, 2, true) // block align
  view.setUint16(34, 16, true) // bits per sample
  ascii(36, 'data')
  view.setUint32(40, dataBytes, true)
  return header
}

export async function transcribeWithOpenAI(options: TranscribeOptions): Promise<string> {
  const form = options.createForm ? options.createForm() : new FormData()
  for (const [name, value] of openAIFormFields(options.language)) {
    form.append(name, value)
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: React Native's FormData uploads a { uri, name, type } part as a file; the DOM type only names Blob.
  form.append('file', options.audio as unknown as Blob)
  return postCloudTranscription({
    provider: 'OpenAI',
    url: OPENAI_STT_URL,
    headers: { Authorization: `Bearer ${options.apiKey}` },
    form,
    audioBytes: options.audioBytes,
    signal: options.signal,
    fetchImpl: options.fetchImpl
  })
}
