import { describe, expect, it, vi } from 'vitest'
import {
  ELEVENLABS_STT_URL,
  elevenLabsFormFields,
  transcribeWithElevenLabs
} from './elevenlabs-transcription'

class FakeForm {
  readonly fields: [string, unknown][] = []
  append(name: string, value: unknown): void {
    this.fields.push([name, value])
  }
}

const AUDIO = {
  uri: 'file:///cache/clip.pcm',
  name: 'dictation.pcm',
  type: 'application/octet-stream'
}

function run(response: { status: number; body?: unknown }, language: 'auto' | 'nl+en' = 'auto') {
  const form = new FakeForm()
  const fetchImpl = vi.fn(async () => ({
    status: response.status,
    ok: response.status >= 200 && response.status < 300,
    json: async () => response.body
  }))
  const result = transcribeWithElevenLabs({
    apiKey: 'test-key',
    language,
    audio: AUDIO,
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the fake implements append, the only FormData member used.
    createForm: () => form as unknown as FormData,
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the fake supplies status, ok and json, the members read.
    fetchImpl: fetchImpl as unknown as (url: string, init: RequestInit) => Promise<Response>
  })
  return { form, fetchImpl, result }
}

describe('ElevenLabs transcription', () => {
  it('asks Scribe for cleaned text from raw 16 kHz PCM', () => {
    expect(Object.fromEntries(elevenLabsFormFields('auto'))).toEqual({
      model_id: 'scribe_v3',
      file_format: 'pcm_s16le_16',
      no_verbatim: 'true',
      tag_audio_events: 'false'
    })
    expect(Object.fromEntries(elevenLabsFormFields('nl+en'))).toMatchObject({
      language_code: 'nl',
      secondary_language_codes: 'en'
    })
  })

  it('posts the clip with the key header and returns the trimmed text', async () => {
    const { form, fetchImpl, result } = run(
      { status: 200, body: { text: '  Draai de tests.  ' } },
      'nl+en'
    )
    await expect(result).resolves.toBe('Draai de tests.')
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(ELEVENLABS_STT_URL)
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({ 'xi-api-key': 'test-key' })
    expect(form.fields).toContainEqual(['file', AUDIO])
  })

  it('explains a refused key without echoing it', async () => {
    const { result } = run({ status: 401, body: { detail: 'test-key is invalid' } })
    const error = await result.catch((err: Error) => err)
    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).toContain('refused the API key')
    expect((error as Error).message).not.toContain('test-key')
  })

  it('returns nothing, without an error, when the user cancels the upload', async () => {
    const aborter = new AbortController()
    const fetchImpl = vi.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init.signal?.addEventListener('abort', () => reject(new Error('aborted')))
        })
    )
    const pending = transcribeWithElevenLabs({
      apiKey: 'test-key',
      language: 'auto',
      audio: AUDIO,
      signal: aborter.signal,
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the fake implements append, the only FormData member used.
      createForm: () => new FakeForm() as unknown as FormData,
      fetchImpl
    })
    aborter.abort()
    await expect(pending).resolves.toBe('')
  })

  it('names quota and other failures by status only', async () => {
    await expect(run({ status: 429 }).result).rejects.toThrow('rate limit')
    await expect(run({ status: 500 }).result).rejects.toThrow('HTTP 500')
  })
})
