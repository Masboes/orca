// One upload to a cloud speech-to-text API: a deadline that grows with the clip, cancel support, and error
// messages that never include the key or the response body. No React Native imports, so node tests can use it.
const TRANSCRIBE_BASE_TIMEOUT_MS = 30_000
// Upload time on a slow link (~1 Mbit/s), so a long clip is not cut off mid-upload.
const TRANSCRIBE_MS_PER_MB = 10_000

export type FetchImpl = (url: string, init: RequestInit) => Promise<Response>

export type CloudTranscriptionRequest = {
  provider: string
  url: string
  headers: Record<string, string>
  form: FormData
  audioBytes?: number
  /** Cancel, interruption or teardown aborts the upload; an aborted request returns ''. */
  signal?: AbortSignal
  fetchImpl?: FetchImpl
}

export async function postCloudTranscription(req: CloudTranscriptionRequest): Promise<string> {
  const controller = new AbortController()
  let timedOut = false
  const deadlineMs =
    TRANSCRIBE_BASE_TIMEOUT_MS + ((req.audioBytes ?? 0) / 1_000_000) * TRANSCRIBE_MS_PER_MB
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, deadlineMs)
  const onOuterAbort = () => controller.abort()
  req.signal?.addEventListener('abort', onOuterAbort, { once: true })
  try {
    return await send(req, controller.signal)
  } catch (err) {
    if (req.signal?.aborted) {
      return ''
    }
    if (timedOut) {
      throw new Error(`${req.provider} took too long to answer.`)
    }
    throw err
  } finally {
    // The deadline covers the body too, so a stalled response cannot hold the mic in processing.
    clearTimeout(timer)
    req.signal?.removeEventListener('abort', onOuterAbort)
  }
}

async function send(req: CloudTranscriptionRequest, signal: AbortSignal): Promise<string> {
  const doFetch = req.fetchImpl ?? ((url: string, init: RequestInit) => fetch(url, init))
  let response: Response
  try {
    response = await doFetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.form,
      signal
    })
  } catch (err) {
    if (signal.aborted) {
      throw err
    }
    throw new Error(`Could not reach ${req.provider}. Check the connection.`)
  }
  if (response.status === 401 || response.status === 403) {
    throw new Error(`${req.provider} refused the API key. Check it in Settings → Voice.`)
  }
  if (response.status === 429) {
    throw new Error(`${req.provider} rate limit or quota reached.`)
  }
  if (!response.ok) {
    throw new Error(`${req.provider} transcription failed (HTTP ${response.status}).`)
  }
  const body: unknown = await response.json().catch((err: unknown) => {
    if (signal.aborted) {
      throw err
    }
    return null
  })
  const text =
    body && typeof body === 'object' && 'text' in body && typeof body.text === 'string'
      ? body.text
      : ''
  return text.trim()
}
