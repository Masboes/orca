// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { XTERM_HTML } from './terminal-webview-html'

function iifeSource(): string {
  const start = XTERM_HTML.indexOf('(function() {')
  const end = XTERM_HTML.lastIndexOf('})();')
  return XTERM_HTML.slice(start, end + '})();'.length)
}

function bodyMarkup(): string {
  const start = XTERM_HTML.indexOf('<body>') + '<body>'.length
  const end = XTERM_HTML.indexOf('<script>', start)
  return XTERM_HTML.slice(start, end)
}

type TerminalStub = ReturnType<typeof makeTerminal>
type TerminalOptions = {
  cursorInactiveStyle?: string
  cursorStyle?: string
  showCursorImmediately?: boolean
}
type RegisteredWindowListener = {
  listener: EventListenerOrEventListenerObject
  options?: boolean | AddEventListenerOptions
  type: string
}

function makeTerminal(writeCallbacks: Array<() => void>, writes: string[]) {
  const terminal = {
    cols: 80,
    rows: 24,
    options: { fontSize: 13 },
    modes: {},
    element: null as HTMLElement | null,
    disposed: false,
    _core: { _renderService: { dimensions: { css: { cell: { width: 8, height: 15 } } } } },
    buffer: {
      active: {
        viewportY: 0,
        baseY: 0,
        length: 1,
        cursorY: 0,
        type: 'normal' as const,
        getLine: () => null
      }
    },
    write(data: string, callback?: () => void) {
      writes.push(data)
      if (callback) {
        writeCallbacks.push(callback)
      }
    },
    open(surface: HTMLElement) {
      terminal.element = surface
    },
    loadAddon() {},
    resize(cols: number, rows: number) {
      terminal.cols = cols
      terminal.rows = rows
    },
    clear() {},
    reset() {},
    refresh() {},
    selectAll() {},
    clearSelection() {},
    select() {},
    scrollLines() {},
    scrollToBottom() {},
    scrollToLine() {},
    getSelection: () => '',
    onData: () => ({ dispose() {} }),
    onLineFeed: () => ({ dispose() {} }),
    onScroll: () => ({ dispose() {} }),
    onWriteParsed: () => ({ dispose() {} }),
    dispose() {
      terminal.disposed = true
    }
  }
  return terminal
}

function dispatchInit(cols: number, initialData: string): void {
  window.dispatchEvent(
    new MessageEvent('message', {
      data: JSON.stringify({ type: 'init', cols, rows: 40, initialData })
    })
  )
}

describe('terminal WebView init surface replacement', () => {
  let animationFrames: Array<() => void>
  let registeredWindowListeners: RegisteredWindowListener[]
  let terminalOptions: TerminalOptions[]
  let terminals: TerminalStub[]
  let writeCallbacks: Array<() => void>
  let writes: string[]

  beforeEach(() => {
    animationFrames = []
    registeredWindowListeners = []
    terminalOptions = []
    terminals = []
    writeCallbacks = []
    writes = []
    const addWindowEventListener = window.addEventListener.bind(window)
    vi.spyOn(window, 'addEventListener').mockImplementation(((
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions
    ) => {
      registeredWindowListeners.push({ type, listener, options })
      addWindowEventListener(type, listener, options)
    }) as typeof window.addEventListener)
    vi.stubGlobal('requestAnimationFrame', (callback: () => void) => {
      animationFrames.push(callback)
      return animationFrames.length
    })
    Object.defineProperty(window, 'innerWidth', { value: 381, configurable: true })
    Object.defineProperty(window, 'innerHeight', { value: 612, configurable: true })
    const webWindow = window as unknown as {
      Terminal: new (options: TerminalOptions) => TerminalStub
      ReactNativeWebView: { postMessage: (data: string) => void }
    }
    webWindow.Terminal = function (options: TerminalOptions) {
      terminalOptions.push(options)
      const terminal = makeTerminal(writeCallbacks, writes)
      terminals.push(terminal)
      return terminal
    } as unknown as new (options: TerminalOptions) => TerminalStub
    webWindow.ReactNativeWebView = { postMessage: vi.fn() }
    document.body.innerHTML = bodyMarkup()
    // eslint-disable-next-line no-new-func
    new Function(iifeSource())()
  })

  afterEach(() => {
    for (const { type, listener, options } of registeredWindowListeners) {
      window.removeEventListener(type, listener as EventListener, options)
    }
    vi.restoreAllMocks()
  })

  it("keeps xterm's inactive cursor visible across replacement surfaces", () => {
    dispatchInit(120, 'desktop')
    dispatchInit(51, 'phone-resize')
    dispatchInit(51, 'phone-scrollback')

    expect(terminalOptions).toHaveLength(3)
    for (const options of terminalOptions) {
      expect(options).toMatchObject({
        cursorStyle: 'bar',
        cursorInactiveStyle: 'block',
        showCursorImmediately: true
      })
    }
  })

  it('grounds the initial replay without clearing the host live pen', () => {
    dispatchInit(80, '\x1b[1mBOLD-RUN-LEFT-OPEN')
    animationFrames.shift()?.()

    expect(writes).toEqual(['\x1b[0m\x1b[1mBOLD-RUN-LEFT-OPEN'])
  })

  it('commits only the newest surface when phone-fit init calls overlap', () => {
    // Why: restored terminals can receive desktop scrollback, a phone resize,
    // and phone scrollback before any xterm replay callback has completed.
    dispatchInit(120, 'desktop')
    animationFrames.shift()?.()
    dispatchInit(51, 'phone-resize')
    animationFrames.shift()?.()
    dispatchInit(51, 'phone-scrollback')
    animationFrames.shift()?.()

    expect(terminals).toHaveLength(3)
    expect(writeCallbacks).toHaveLength(3)
    writeCallbacks[2]?.()
    writeCallbacks[0]?.()
    writeCallbacks[1]?.()

    const surfaces = document.querySelectorAll('#terminal-container > div')
    expect(surfaces).toHaveLength(1)
    expect(surfaces[0]?.id).toBe('terminal-surface')
    expect((surfaces[0] as HTMLElement).style.visibility).toBe('visible')
    expect(terminals.map((terminal) => terminal.disposed)).toEqual([true, true, false])
  })
  it('a clear before the first frame finishes the swap, so the terminal takes touches and output', () => {
    vi.useFakeTimers()
    try {
      dispatchInit(51, 'scrollback')
      // A clear before the first frame used to leave the hidden surface in front and writes unpumped.
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'clear' }) }))
      animationFrames.shift()?.()
      window.dispatchEvent(
        new MessageEvent('message', { data: JSON.stringify({ type: 'write', data: 'live' }) })
      )
      vi.advanceTimersByTime(50)

      const surfaces = document.querySelectorAll('#terminal-container > div')
      expect(surfaces).toHaveLength(1)
      expect((surfaces[0] as HTMLElement).style.visibility).toBe('visible')
      expect(writes.length).toBeGreaterThan(0)
    } finally {
      vi.useRealTimers()
    }
  })

  it('commits a normally finished swap once, with no recovery report', () => {
    vi.useFakeTimers()
    try {
      dispatchInit(51, 'scrollback')
      animationFrames.shift()?.()
      for (let step = 0; step < 5; step++) {
        vi.advanceTimersByTime(20)
        while (writeCallbacks.length > 0) {
          writeCallbacks.shift()?.()
        }
      }
      expect((document.querySelector('#terminal-surface') as HTMLElement).style.visibility).toBe(
        'visible'
      )
      const post = (
        window as unknown as { ReactNativeWebView: { postMessage: ReturnType<typeof vi.fn> } }
      ).ReactNativeWebView.postMessage
      post.mockClear()

      vi.advanceTimersByTime(2000)

      const errors = post.mock.calls.filter(([data]) =>
        String(data).includes('surface swap recovered')
      )
      expect(errors).toEqual([])
    } finally {
      vi.useRealTimers()
    }
  })
  it('a clear during the replay finishes the swap once, without disposing anything twice', () => {
    dispatchInit(120, 'desktop')
    animationFrames.shift()?.()
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }
    dispatchInit(51, 'phone')
    animationFrames.shift()?.()
    const disposeCounts = terminals.map(() => 0)
    terminals.forEach((terminal, index) => {
      const dispose = terminal.dispose
      terminal.dispose = () => {
        disposeCounts[index] += 1
        dispose()
      }
    })
    // The replay write is still parsing when the clear arrives.
    window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify({ type: 'clear' }) }))
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }

    const surfaces = document.querySelectorAll('#terminal-container > div')
    expect(surfaces).toHaveLength(1)
    expect((surfaces[0] as HTMLElement).style.visibility).toBe('visible')
    expect(disposeCounts).toEqual([1, 0])
  })
  it('applies a resize only after the output queued before it has been parsed', async () => {
    dispatchInit(80, 'scrollback')
    animationFrames.shift()?.()
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }
    const live = terminals[terminals.length - 1]!
    const resize = vi.spyOn(live, 'resize')
    const send = (data: unknown) =>
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(data) }))
    send({ type: 'write', data: 'output written for 80x40' })
    send({ type: 'resize', cols: 80, rows: 30 })
    expect(resize).not.toHaveBeenCalled()
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }
    await Promise.resolve()
    expect(resize).toHaveBeenCalledWith(80, 30)
  })

  it('queues a text-scale resize behind the output before it', async () => {
    dispatchInit(80, 'scrollback')
    animationFrames.shift()?.()
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }
    const live = terminals[terminals.length - 1]!
    const resize = vi.spyOn(live, 'resize')
    const send = (data: unknown) =>
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(data) }))
    send({ type: 'write', data: 'output before the pinch' })
    send({ type: 'set-font-scale', fontScale: 2 })
    while (animationFrames.length > 0) {
      animationFrames.shift()?.()
    }
    expect(resize).not.toHaveBeenCalled()
    writeCallbacks.shift()?.()
    await Promise.resolve()
    expect(resize).toHaveBeenCalledTimes(1)
  })

  it('never hands xterm an empty chunk, which its flush would strand', () => {
    dispatchInit(80, 'scrollback')
    animationFrames.shift()?.()
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }
    const send = (data: unknown) =>
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(data) }))
    const writesAtStart = writes.length
    send({ type: 'write', data: 'status \u23fa' })
    writeCallbacks.shift()?.()
    // The selector-only chunk normalizes to '' because the dot already got its text selector.
    send({ type: 'write', data: '\ufe0f' })
    send({ type: 'write', data: 'next line' })
    expect(writes.slice(writesAtStart)).toEqual(['status \u23fa\ufe0e', 'next line'])
  })

  it('never resizes inside an xterm write callback, where a resize re-parses the chunk', async () => {
    dispatchInit(80, 'scrollback')
    animationFrames.shift()?.()
    while (writeCallbacks.length > 0) {
      writeCallbacks.shift()?.()
    }
    const live = terminals[terminals.length - 1]!
    // xterm calls a write callback before it moves past the chunk; term.resize() then flushes the chunk again.
    let insideWriteCallback = false
    const resizedInsideCallback: boolean[] = []
    const writesBeforeResize: number[] = []
    const write = live.write
    live.write = (data, callback) =>
      write(data, () => {
        insideWriteCallback = true
        try {
          callback?.()
        } finally {
          insideWriteCallback = false
        }
      })
    vi.spyOn(live, 'resize').mockImplementation((cols, rows) => {
      resizedInsideCallback.push(insideWriteCallback)
      writesBeforeResize.push(writes.length)
      live.cols = cols
      live.rows = rows
    })
    const send = (data: unknown) =>
      window.dispatchEvent(new MessageEvent('message', { data: JSON.stringify(data) }))
    const writesAtStart = writes.length
    send({ type: 'write', data: 'frame for 54x40' })
    send({ type: 'resize', cols: 54, rows: 54 })
    send({ type: 'write', data: 'frame for 54x54' })
    writeCallbacks.shift()?.()
    // The frame written after the resize must not reach xterm before the resize does.
    expect(writes.slice(writesAtStart)).toEqual(['frame for 54x40'])
    await Promise.resolve()
    expect(resizedInsideCallback).toEqual([false])
    expect(writesBeforeResize).toEqual([writesAtStart + 1])
    expect(writes.slice(writesAtStart)).toEqual(['frame for 54x40', 'frame for 54x54'])
  })
  it('reports a stalled frame clock after output, so the app can nudge the view', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    try {
      dispatchInit(80, 'scrollback')
      animationFrames.shift()?.()
      const post = (
        window as unknown as { ReactNativeWebView: { postMessage: ReturnType<typeof vi.fn> } }
      ).ReactNativeWebView.postMessage
      post.mockClear()
      // Frames never run here (the stub queues them), like a WebView whose frame clock Android paused.
      window.dispatchEvent(
        new MessageEvent('message', { data: JSON.stringify({ type: 'write', data: 'new output' }) })
      )
      vi.advanceTimersByTime(700)
      const stalls = post.mock.calls.filter(([data]) => String(data).includes('frame-stall'))
      expect(stalls).toHaveLength(1)
    } finally {
      vi.useRealTimers()
    }
  })
})
