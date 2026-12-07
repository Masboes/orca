// A host behind Cloudflare Access (for example a tunnel hostname) admits the app with a service token, sent as two
// headers on every dial. No React Native imports: the dial path runs in node tests. Storage fills this cache.
export type CloudflareAccessCredentials = { clientId: string; clientSecret: string }

const cache = new Map<string, CloudflareAccessCredentials>()

export function cloudflareAccessHostname(endpoint: string): string | null {
  try {
    // A trailing dot names the same host; keep one key for both spellings.
    const hostname = new URL(endpoint).hostname.toLowerCase().replace(/\.$/, '')
    // IP literals are refused: Access sits on a tunnel hostname, and a tailnet IP must never get the token.
    return /^[a-z0-9.-]+$/.test(hostname) && !/^[0-9.]+$/.test(hostname) ? hostname : null
  } catch {
    return null
  }
}

export function setCachedCloudflareAccess(
  hostname: string,
  credentials: CloudflareAccessCredentials | null
): void {
  if (credentials) {
    cache.set(hostname, credentials)
  } else {
    cache.delete(hostname)
  }
}

export function getCachedCloudflareAccess(endpoint: string): CloudflareAccessCredentials | null {
  const hostname = cloudflareAccessHostname(endpoint)
  return (hostname && cache.get(hostname)) || null
}

/** Cloudflare's own token alphabet; it keeps values out of native errors and inside the log redaction. */
export function isValidCloudflareAccessValue(value: string): boolean {
  return /^[A-Za-z0-9._-]{1,512}$/.test(value)
}

/** Only TLS dials carry the token; a plain ws:// dial to the same hostname would expose it on the network. */
export function cloudflareAccessHeaders(endpoint: string): Record<string, string> | undefined {
  let secure = false
  try {
    secure = new URL(endpoint).protocol === 'wss:'
  } catch {
    return undefined
  }
  const credentials = secure ? getCachedCloudflareAccess(endpoint) : null
  return credentials
    ? {
        'CF-Access-Client-Id': credentials.clientId,
        'CF-Access-Client-Secret': credentials.clientSecret
      }
    : undefined
}

type ReactNativeWebSocketConstructor = new (
  url: string,
  protocols: string | string[] | null,
  options: { headers: Record<string, string> }
) => WebSocket

/** A WebSocket that carries the endpoint's Cloudflare Access headers when it has a token (React Native accepts headers). */
export function openWebSocket(endpoint: string): WebSocket {
  const headers = cloudflareAccessHeaders(endpoint)
  if (!headers) {
    return new WebSocket(endpoint)
  }
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: React Native's WebSocket takes this third argument (Libraries/WebSocket/WebSocket.js); the project compiles against the DOM type, which omits it.
  const ReactNativeWebSocket = WebSocket as unknown as ReactNativeWebSocketConstructor
  return new ReactNativeWebSocket(endpoint, null, { headers })
}

export function resetCloudflareAccessCacheForTests(): void {
  cache.clear()
}
