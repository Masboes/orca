// MOCK_CLAUDE_REDRAW=alt|inline: term-1 runs a Claude-Code-like TUI that redraws continuously, so the
// mobile terminal can be checked for frozen frames and for drift from the host screen (garbled cells).
//   alt    - fullscreen mode: alternate screen, cell-level diffs with absolute cursor moves.
//   inline - main buffer: Ink-style erase-and-redraw of the bottom block with relative cursor moves.
// Row 1 is a colour bar that changes every tick, so a screenshot shows which tick the phone drew.
// The host screen is a headless xterm (root node_modules), so snapshots match what was streamed.
// MOCK_CLAUDE_CONTROL_FILE: optional file of one-shot commands, read and emptied every tick:
//   resize <cols> <rows> [silent]  - the host PTY changes size (silent: subscribers are not told)
//   drop <n>                       - the next n output chunks never reach subscribers
//   pause | resume                 - stop or restart the program's output
import { readFileSync, writeFileSync } from 'node:fs'

type HeadlessTerminal = {
  cols: number
  rows: number
  write(data: string, callback?: () => void): void
  resize(cols: number, rows: number): void
  loadAddon(addon: unknown): void
}
type SerializeAddon = { serialize(): string }

export type ClaudeRedrawSubscriber = {
  onData(chunk: string): void
  onResized(cols: number, rows: number): void
}

export type ClaudeRedrawMode = 'alt' | 'inline'

export function readClaudeRedrawMode(): ClaudeRedrawMode | null {
  const mode = process.env.MOCK_CLAUDE_REDRAW
  return mode === 'alt' || mode === 'inline' ? mode : null
}

const ESC = '\x1b'
const BAR_COLORS = [41, 42, 43, 44, 45, 46]
const TICK_MS = Number(process.env.MOCK_CLAUDE_TICK_MS) || 120
const SPINNER = ['·', '✢', '✳', '✶', '✻', '✽']
const TOOLS = ['Read', 'Edit', 'Bash', 'Grep', 'Write']
const FILES = [
  'src/auth/session.ts',
  'src/auth/middleware.ts',
  'src/api/routes.ts',
  'test/auth.test.ts'
]

function pad(text: string, width: number): string {
  const chars = Array.from(text)
  return chars.length >= width
    ? chars.slice(0, width).join('')
    : text + ' '.repeat(width - chars.length)
}

function transcriptLine(index: number): string {
  const tool = TOOLS[index % TOOLS.length]
  const file = FILES[(index * 7) % FILES.length]
  return index % 3 === 0
    ? `⏺ ${tool}(${file}) step ${index}`
    : `  ⎿  ${(index * 13) % 97} lines · ${file.split('/').pop()} #${index}`
}

/** One fake Claude session: a host screen model plus the program writing to it. */
export class ClaudeRedrawHost {
  private term: HeadlessTerminal | null = null
  private serializer: SerializeAddon | null = null
  private readonly subscribers = new Set<ClaudeRedrawSubscriber>()
  private tick = 0
  private transcript: string[] = []
  private prevFrame: string[] | null = null
  private prevBlockHeight = 0
  private printedTick = 0
  private dropChunks = 0
  private paused = false
  private timer: ReturnType<typeof setInterval> | null = null
  private ready: Promise<void> | null = null

  constructor(
    private readonly mode: ClaudeRedrawMode,
    private readonly controlFile = process.env.MOCK_CLAUDE_CONTROL_FILE
  ) {}

  private start(): Promise<void> {
    this.ready ??= (async () => {
      const { Terminal } = (await import('@xterm/headless')) as unknown as {
        Terminal: new (opts: object) => HeadlessTerminal
      }
      const { SerializeAddon } = (await import('@xterm/addon-serialize')) as unknown as {
        SerializeAddon: new () => SerializeAddon
      }
      this.term = new Terminal({ cols: 80, rows: 24, scrollback: 5000, allowProposedApi: true })
      this.serializer = new SerializeAddon()
      this.term.loadAddon(this.serializer)
      for (let i = 0; i < 30; i++) {
        this.transcript.push(transcriptLine(i))
      }
      this.output(this.mode === 'alt' ? `${ESC}[?1049h${ESC}[?25l` : `${ESC}[?25l`)
      this.redraw(true)
      this.timer = setInterval(() => this.step(), TICK_MS)
    })()
    return this.ready
  }

  /** Subscribe at the phone's viewport (phone fit); resolves with a snapshot that the live data continues. */
  async subscribe(
    subscriber: ClaudeRedrawSubscriber,
    viewport?: { cols?: number; rows?: number }
  ): Promise<{ cols: number; rows: number; serialized: string }> {
    await this.start()
    const term = this.term!
    if (
      viewport?.cols &&
      viewport?.rows &&
      (viewport.cols !== term.cols || viewport.rows !== term.rows)
    ) {
      this.resize(viewport.cols, viewport.rows, false)
    }
    await new Promise<void>((resolve) => term.write('', resolve))
    // Why: no await between serialize and add, so no chunk can fall between the snapshot and live data.
    const snapshot = { cols: term.cols, rows: term.rows, serialized: this.serializer!.serialize() }
    this.subscribers.add(subscriber)
    return snapshot
  }

  unsubscribe(subscriber: ClaudeRedrawSubscriber): void {
    this.subscribers.delete(subscriber)
  }

  resize(cols: number, rows: number, silent: boolean): void {
    const term = this.term
    if (!term || (cols === term.cols && rows === term.rows)) {
      return
    }
    // A busy program: output lands right before the size change, as it does while Claude streams.
    if (!this.paused) {
      this.redraw(false)
    }
    term.resize(cols, rows)
    console.log(`[claude-redraw] host PTY ${cols}x${rows}${silent ? ' (silent)' : ''}`)
    if (!silent) {
      for (const s of this.subscribers) {
        s.onResized(cols, rows)
      }
    }
    // Like SIGWINCH: the program repaints after the size change reaches it.
    setTimeout(() => this.redraw(true), 30)
  }

  private output(data: string): void {
    this.term?.write(data)
    if (this.dropChunks > 0) {
      this.dropChunks--
      return
    }
    for (const s of this.subscribers) {
      s.onData(data)
    }
  }

  private readControl(): void {
    if (!this.controlFile) {
      return
    }
    let text = ''
    try {
      text = readFileSync(this.controlFile, 'utf8')
    } catch {
      return
    }
    if (!text.trim()) {
      return
    }
    writeFileSync(this.controlFile, '')
    for (const line of text.split('\n')) {
      const [cmd, a, b, c] = line.trim().split(/\s+/)
      if (cmd === 'resize') {
        this.resize(Number(a), Number(b), c === 'silent')
      } else if (cmd === 'drop') {
        this.dropChunks = Number(a) || 1
      } else if (cmd === 'pause') {
        this.paused = true
      } else if (cmd === 'resume') {
        this.paused = false
      }
      if (cmd) {
        console.log(`[claude-redraw] control: ${line.trim()}`)
      }
    }
  }

  private step(): void {
    this.readControl()
    if (this.paused) {
      return
    }
    this.tick++
    if (this.tick % 8 === 0) {
      this.transcript.push(transcriptLine(this.transcript.length))
    }
    this.redraw(false)
  }

  private bottomBlock(cols: number): string[] {
    const t = this.tick
    const inner = Math.max(4, cols - 4)
    const typed = 'refactor the auth module to use JWT'.slice(0, (t % 40) + 1)
    return [
      `${SPINNER[t % SPINNER.length]} Thinking… (${Math.floor((t * TICK_MS) / 1000)}s · ↓ ${(t * 37) % 9000} tokens)`,
      `╭${'─'.repeat(inner + 2)}╮`,
      `│ ${pad(`> ${typed}`, inner)} │`,
      `╰${'─'.repeat(inner + 2)}╯`,
      // Real Claude Code: a blank row, then the permission-mode footer on the last row.
      '',
      `  ⏵⏵ auto mode on (shift+tab to cycle) · tick ${String(t).padStart(5, '0')}`
    ].map((line) => pad(line, cols))
  }

  private bar(cols: number): string {
    const color = BAR_COLORS[this.tick % BAR_COLORS.length]
    return `${ESC}[30;${color}m${pad(` TICK ${String(this.tick).padStart(5, '0')} `, cols)}${ESC}[0m`
  }

  private redraw(full: boolean): void {
    const term = this.term
    if (!term) {
      return
    }
    if (this.mode === 'alt') {
      this.redrawAlt(term.cols, term.rows, full)
    } else {
      this.redrawInline(term.cols, full)
    }
  }

  private redrawAlt(cols: number, rows: number, full: boolean): void {
    const block = this.bottomBlock(cols)
    const bodyRows = Math.max(0, rows - 1 - block.length)
    const body = this.transcript.slice(-bodyRows).map((line) => pad(line, cols))
    while (body.length < bodyRows) {
      body.unshift(pad('', cols))
    }
    const frame = [...body, ...block]
    let out = `${ESC}[?2026h${ESC}[1;1H${this.bar(cols)}`
    if (full || !this.prevFrame || this.prevFrame.length !== frame.length) {
      out += `${ESC}[2;1H${ESC}[J`
      frame.forEach((line, i) => (out += `${ESC}[${i + 2};1H${line}`))
    } else {
      frame.forEach((line, i) => (out += cellDiff(this.prevFrame![i], line, i + 2)))
    }
    this.prevFrame = frame
    this.output(`${out}${ESC}[?2026l`)
  }

  private redrawInline(cols: number, full: boolean): void {
    let out = ''
    if (this.prevBlockHeight > 0 && !full) {
      // Ink's eraseLines: clear the block bottom-up with relative moves.
      for (let i = 0; i < this.prevBlockHeight; i++) {
        out += `${ESC}[2K` + (i < this.prevBlockHeight - 1 ? `${ESC}[1A` : '')
      }
      out += `${ESC}[G`
    } else if (full) {
      out += `${ESC}[2J${ESC}[3J${ESC}[H`
      out += this.transcript.map((line) => pad(line, cols).trimEnd()).join('\r\n') + '\r\n'
    }
    // Why: one transcript line per eighth tick, even when a tick redraws twice (the pre-resize frame).
    if (!full && this.tick % 8 === 0 && this.printedTick !== this.tick) {
      this.printedTick = this.tick
      out += this.transcript.at(-1) + '\r\n'
    }
    const block = [this.bar(cols), ...this.bottomBlock(cols).map((line) => line.trimEnd())]
    out += block.join('\r\n')
    this.prevBlockHeight = block.length
    this.output(out)
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer)
    }
    this.timer = null
  }
}

/** Absolute-move diff of one row: only the changed runs are rewritten, like a cell renderer. */
export function cellDiff(prev: string, next: string, row: number): string {
  const a = Array.from(prev)
  const b = Array.from(next)
  let out = ''
  let col = 0
  while (col < b.length) {
    if (a[col] === b[col]) {
      col++
      continue
    }
    const start = col
    while (col < b.length && a[col] !== b[col]) {
      col++
    }
    out += `${ESC}[${row};${start + 1}H${b.slice(start, col).join('')}`
  }
  return out
}
