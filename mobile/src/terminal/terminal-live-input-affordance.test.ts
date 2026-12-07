import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sessionRouteSource = readFileSync(
  new URL('../../app/h/[hostId]/session/[worktreeId].tsx', import.meta.url),
  'utf8'
)
const liveInputFocusSource = readFileSync(
  new URL('./use-terminal-live-input-focus.ts', import.meta.url),
  'utf8'
)

function liveInputBarBlock(): string {
  const start = sessionRouteSource.indexOf('{liveInputEnabled ? (')
  expect(start).toBeGreaterThanOrEqual(0)
  const end = sessionRouteSource.indexOf(') : null}', start)
  expect(end).toBeGreaterThan(start)
  return sessionRouteSource.slice(start, end)
}

function liveInputCaptureFieldSource(): string {
  const start = sessionRouteSource.indexOf('const liveInputCaptureField = (')
  expect(start).toBeGreaterThanOrEqual(0)
  return sessionRouteSource.slice(start, sessionRouteSource.indexOf('\n  )\n', start))
}

describe('terminal live input affordance', () => {
  it('keeps the keyboard button in the bottom row wired as the focus control', () => {
    const block = liveInputBarBlock()

    expect(block).toContain('onPress={focusLiveInput}')
    expect(block).toContain('accessibilityRole="button"')
    expect(block).toContain('accessibilityLabel="Show keyboard for live terminal input"')
    expect(block).toContain(
      'accessibilityHint="Typed text is sent directly to the active terminal"'
    )
    expect(block).toContain('!canSend && styles.accessoryKeyDisabled')
    expect(block).toContain('{liveInputCaptureField}')
    expect(liveInputCaptureFieldSource()).toContain('showSoftInputOnFocus')
    expect(sessionRouteSource).toContain('useTerminalLiveInputFocus({')
    expect(sessionRouteSource).toContain('return resetLiveInputFocus')
    expect(liveInputFocusSource).toContain('focusTerminalLiveInputTarget(inputRef.current')
    expect(liveInputFocusSource).toContain('lifecycleIdentity,')
    expect(liveInputFocusSource).toContain('resetLiveInputFocus')
    expect(liveInputFocusSource).toContain('keyboardHeight: context.keyboardHeight')
    expect(liveInputFocusSource).toContain(
      'scheduleTerminalLiveInputFocus(timerRef, focusLiveInput)'
    )
  })
})
