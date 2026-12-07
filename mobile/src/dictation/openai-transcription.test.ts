import { describe, expect, it, vi } from 'vitest'
import {
  OPENAI_STT_MODEL,
  OPENAI_STT_URL,
  openAIFormFields,
  transcribeWithOpenAI,
  wavHeader
} from './openai-transcription'

class FakeForm {
  readonly fields: [string, unknown][] = []
  append(name: string, value: unknown): void {
    this.fields.push([name, value])
  }
}

const AUDIO = { uri: 'file:///cache/clip.wav', name: 'dictation.wav', type: 'audio/wav' }

function run(response: { status: number; body?: unknown }) {
  const form = new FakeForm()
  const fetchImpl = vi.fn(async () => ({
    status: response.status,
    ok: response.status >= 200 && response.status < 300,
    json: async () => response.body
  }))
  const result = transcribeWithOpenAI({
    apiKey: 'sk-proj-test',
    language: 'nl+en',
    audio: AUDIO,
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the fake implements append, the only FormData member used.
    createForm: () => form as unknown as FormData,
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the fake supplies status, ok and json, the members read.
    fetchImpl: fetchImpl as unknown as (url: string, init: RequestInit) => Promise<Response>
  })
  return { form, fetchImpl, result }
}

describe('OpenAI transcription', () => {
  it('sends the WAV to gpt-transcribe with a bearer key and the expected languages', async () => {
    const { form, fetchImpl, result } = run({ status: 200, body: { text: ' draai de tests ' } })
    await expect(result).resolves.toBe('draai de tests')
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(OPENAI_STT_URL)
    expect(init.headers).toEqual({ Authorization: 'Bearer sk-proj-test' })
    expect(form.fields).toEqual([
      ['model', OPENAI_STT_MODEL],
      ['languages[]', 'nl'],
      ['languages[]', 'en'],
      ['file', AUDIO]
    ])
  })

  it('lets the model detect the language on auto', () => {
    expect(openAIFormFields('auto')).toEqual([['model', 'gpt-transcribe']])
  })

  it('names the provider in errors and never echoes the key', async () => {
    const { result } = run({ status: 401 })
    await expect(result).rejects.toThrow('OpenAI refused the API key')
    await expect(run({ status: 500 }).result).rejects.not.toThrow('sk-proj-test')
  })

  it('writes a 16 kHz 16-bit mono WAV header for the PCM that follows', () => {
    const header = wavHeader(32_000)
    const view = new DataView(header.buffer)
    const text = (offset: number) => String.fromCharCode(...header.slice(offset, offset + 4))
    expect(header.byteLength).toBe(44)
    expect([text(0), text(8), text(12), text(36)]).toEqual(['RIFF', 'WAVE', 'fmt ', 'data'])
    expect(view.getUint32(4, true)).toBe(36 + 32_000)
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint32(24, true)).toBe(16_000)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(32_000)
  })
})
