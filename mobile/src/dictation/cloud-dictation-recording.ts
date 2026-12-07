import { Directory, File as FsFile, Paths } from 'expo-file-system'
import { markLocalDictation } from './local-dictation-ids'
import type { CloudDictationProvider, ResolvedCloudDictation } from './cloud-dictation-settings'
import { transcribeWithElevenLabs } from './elevenlabs-transcription'
import { transcribeWithOpenAI, wavHeader } from './openai-transcription'

// 16 kHz 16-bit mono is 32 kB a second. The recording stops itself (and is transcribed) at the cap, which stays
// under each API's upload limit: OpenAI takes 25 MB per file (~13 min), ElevenLabs far more.
const BYTES_PER_SECOND = 16_000 * 2
const WRITE_BLOCK_BYTES = 1_000_000
const EMPTY = new Uint8Array(0)
export const MAX_RECORDING_SECONDS: Record<CloudDictationProvider, number> = {
  openai: 12 * 60,
  elevenlabs: 30 * 60
}
const CLIP_PREFIX = 'orca-dictation-'

/** One dictation's PCM, kept on the phone and sent to the chosen cloud model in one request when it stops. */
export class CloudDictationRecording {
  private readonly chunks: Uint8Array[] = []
  private size = 0
  private readonly aborter = new AbortController()
  full = false

  constructor(
    readonly dictationId: string,
    private readonly settings: ResolvedCloudDictation
  ) {
    markLocalDictation(dictationId)
  }

  /** False once the cap is reached: the caller stops the recording instead of losing audio silently. */
  append(data: ArrayBuffer | Uint8Array): boolean {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data)
    const maxBytes = MAX_RECORDING_SECONDS[this.settings.provider] * BYTES_PER_SECOND
    if (this.full || this.size + bytes.byteLength > maxBytes) {
      this.full = true
      return false
    }
    // Copy: the native event may reuse its buffer.
    this.chunks.push(bytes.slice())
    this.size += bytes.byteLength
    return true
  }

  /** Cancel, interruption or teardown: drop the audio and stop any upload in flight. */
  abort(): void {
    this.aborter.abort()
    this.chunks.length = 0
    this.size = 0
  }

  async transcribe(): Promise<string> {
    // Both models need at least 100 ms of audio.
    if (this.size < 3_200 || this.aborter.signal.aborted) {
      return ''
    }
    // ElevenLabs takes raw PCM; OpenAI needs a container, so the same samples go up as WAV.
    const wav = this.settings.provider === 'openai'
    const header = wav ? wavHeader(this.size) : new Uint8Array(0)
    const file = new FsFile(Paths.cache, `${CLIP_PREFIX}${Date.now()}.${wav ? 'wav' : 'pcm'}`)
    file.create({ overwrite: true })
    try {
      // Written in ~1 MB blocks (copied out, so no typed-array view crosses to native), each chunk released as it is copied, so a 30-minute clip never sits in memory
      // twice (and the native side is not called once per 32 ms chunk).
      const chunks = this.chunks.splice(0)
      const block = new Uint8Array(WRITE_BLOCK_BYTES)
      let used = 0
      let offset = header.byteLength
      const handle = file.open()
      try {
        handle.writeBytes(header)
        for (let i = 0; i < chunks.length; i++) {
          const chunk = chunks[i]!
          chunks[i] = EMPTY
          if (used + chunk.byteLength > block.byteLength) {
            handle.writeBytes(block.slice(0, used))
            used = 0
          }
          if (chunk.byteLength > block.byteLength) {
            handle.writeBytes(chunk)
          } else {
            block.set(chunk, used)
            used += chunk.byteLength
          }
          offset += chunk.byteLength
        }
        handle.writeBytes(block.slice(0, used))
      } finally {
        handle.close()
      }
      const { provider, apiKey, language } = this.settings
      const upload = { apiKey, language, audioBytes: offset, signal: this.aborter.signal }
      return provider === 'openai'
        ? await transcribeWithOpenAI({
            ...upload,
            audio: { uri: file.uri, name: 'dictation.wav', type: 'audio/wav' }
          })
        : await transcribeWithElevenLabs({
            ...upload,
            audio: { uri: file.uri, name: 'dictation.pcm', type: 'application/octet-stream' }
          })
    } finally {
      deleteQuietly(file)
    }
  }
}

function deleteQuietly(file: FsFile): void {
  try {
    file.delete()
  } catch {
    // The OS clears the cache directory; a leftover clip is not worth failing the transcript.
  }
}

/** Clips left behind when the app was killed mid-upload. */
export function sweepLeftoverDictationClips(): void {
  try {
    for (const entry of new Directory(Paths.cache).list()) {
      if (entry instanceof FsFile && entry.name.startsWith(CLIP_PREFIX)) {
        deleteQuietly(entry)
      }
    }
  } catch {
    // Best effort.
  }
}
