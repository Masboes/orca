import { File as FsFile, Paths } from 'expo-file-system'
import {
  transcribeWithElevenLabs,
  type ElevenLabsDictationLanguage
} from './elevenlabs-transcription'

// About 10 minutes of 16 kHz 16-bit mono; beyond this the recording stops growing instead of exhausting memory.
const MAX_RECORDING_BYTES = 16_000 * 2 * 600

/** Keeps one dictation's PCM on the phone, then sends it to ElevenLabs in one request when it stops. */
export class ElevenLabsRecording {
  private readonly chunks: Uint8Array[] = []
  private size = 0

  constructor(
    private readonly settings: { apiKey: string; language: ElevenLabsDictationLanguage }
  ) {}

  append(data: ArrayBuffer | Uint8Array): void {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
    if (this.size + bytes.byteLength > MAX_RECORDING_BYTES) {
      return
    }
    // Copy: the native event may reuse its buffer.
    this.chunks.push(bytes.slice())
    this.size += bytes.byteLength
  }

  async transcribe(): Promise<string> {
    // ElevenLabs needs at least 100 ms of audio.
    if (this.size < 3_200) {
      return ''
    }
    const pcm = new Uint8Array(this.size)
    let offset = 0
    for (const chunk of this.chunks) {
      pcm.set(chunk, offset)
      offset += chunk.byteLength
    }
    const file = new FsFile(Paths.cache, `orca-dictation-${Date.now()}.pcm`)
    file.create({ overwrite: true })
    try {
      file.write(pcm)
      return await transcribeWithElevenLabs({
        ...this.settings,
        audio: { uri: file.uri, name: 'dictation.pcm', type: 'application/octet-stream' }
      })
    } finally {
      try {
        file.delete()
      } catch {
        // The cache directory is cleared by the OS; a leftover clip is not worth failing the transcript.
      }
    }
  }
}
