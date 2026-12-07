import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const source = readFileSync(
  new URL('../../app/h/[hostId]/session/[worktreeId].tsx', import.meta.url),
  'utf8'
)
const sheetSource = readFileSync(new URL('./MobileSessionSheet.tsx', import.meta.url), 'utf8')

function quickCommandsHandlerSource(): string {
  const start = source.indexOf('onQuickCommands={() => {')
  expect(start).toBeGreaterThanOrEqual(0)
  return source.slice(start, source.indexOf('actions={[', start))
}

describe('quick-commands entry', () => {
  it('stays in the session sheet next to New tab, behind the capability gate', () => {
    expect(sheetSource).toContain('accessibilityLabel="New tab"')
    expect(sheetSource).toContain('accessibilityLabel="Quick commands"')
    const handler = quickCommandsHandlerSource()
    expect(handler).toContain('if (quickCommandsSupported === true)')
    expect(handler).toContain('setShowQuickCommands(true)')
    expect(handler).toContain('Desktop update required for quick commands')
    expect(handler).toContain('Checking desktop capabilities — try again in a moment')
  })

  it('only presents the sheet after support is confirmed', () => {
    expect(source).toContain('visible={showQuickCommands && quickCommandsSupported === true}')
  })
})
