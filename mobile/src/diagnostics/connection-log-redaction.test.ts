import { describe, expect, it } from 'vitest'
import { redactConnectionLogText } from './connection-log-redaction'

describe('Cloudflare Access header redaction', () => {
  it.each([
    ['CF-Access-Client-Secret: abc123def', 'CF-Access-Client-Secret: [redacted]'],
    ['cf-access-client-id=id.access, next', 'cf-access-client-id=[redacted], next'],
    ['{"CF-Access-Client-Secret":"abc 123"}', '{"CF-Access-Client-Secret":"[redacted]"}'],
    ["CF-Access-Client-Id: 'id.access'", "CF-Access-Client-Id: '[redacted]'"],
    [
      'Unexpected char 0x0a in CF-Access-Client-Secret value: abc123',
      'Unexpected char 0x0a in CF-Access-Client-Secret value: [redacted]'
    ],
    ['{"CF-Access-Client-Secret":"abc123', '{"CF-Access-Client-Secret":"[redacted]'],
    ['"CF-Access-Client-Secret":"abc\rnext', '"CF-Access-Client-Secret":"[redacted]\rnext'],
    ['"CF-Access-Client-Secret":"abc\\', '"CF-Access-Client-Secret":"[redacted]'],
    ['"CF-Access-Client-Secret":"abc\\\nnext', '"CF-Access-Client-Secret":"[redacted]\nnext']
  ])('redacts %s', (input, expected) => {
    expect(redactConnectionLogText(input)).toBe(expected)
  })
})
