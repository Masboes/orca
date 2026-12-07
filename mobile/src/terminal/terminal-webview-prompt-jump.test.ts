import { Script } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'
import { TERMINAL_PROMPT_JUMP_JS } from './terminal-webview-prompt-jump-injected'

function run(lines: string[]) {
  const scrollToLine = vi.fn()
  const term = {
    scrollToLine,
    buffer: {
      active: {
        length: lines.length,
        getLine: (row: number) =>
          lines[row] === undefined ? null : { translateToString: () => lines[row] }
      }
    }
  }
  const context: { term: typeof term; result?: boolean } = { term }
  new Script(`${TERMINAL_PROMPT_JUMP_JS}\nresult = scrollToLastPrompt();`).runInNewContext(context)
  return { found: context.result, scrollToLine }
}

describe('scroll to the last prompt', () => {
  it('finds the latest prompt above the input box, not the input line itself', () => {
    const rule = '─'.repeat(40)
    const { found, scrollToLine } = run([
      '❯ first question',
      'answer one',
      '❯ second question',
      'a long answer',
      'more answer',
      rule,
      '❯ ',
      rule,
      '  auto mode on'
    ])
    expect(found).toBe(true)
    expect(scrollToLine).toHaveBeenCalledWith(1)
  })

  it('reports no prompt in a plain shell', () => {
    expect(run(['$ ls', 'file.txt']).found).toBe(false)
  })
})
