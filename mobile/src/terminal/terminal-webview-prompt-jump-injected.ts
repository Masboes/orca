// "To my last message". Claude Code's fullscreen mode (alt screen, mouse on) keeps its own transcript and has no
// key for this, but once scrolled up from the bottom its top row is a header with the latest prompt, and a click on
// it jumps there: so the page scrolls a tick if needed and clicks that row. Without mouse tracking (classic scrollback) it scrolls
// the terminal to the last "❯ …" (older: "> …") line above the input box, fenced by horizontal rules.
export const TERMINAL_PROMPT_JUMP_JS = String.raw`
  function promptJumpLineText(buffer, row) {
    var line = buffer.getLine(row);
    return line ? line.translateToString(true) : '';
  }

  // The header row Claude's fullscreen mode shows at the top once the latest prompt has scrolled out of view.
  function claudePromptHeaderShown() {
    var buffer = term && term.buffer && term.buffer.active;
    var line = buffer && buffer.getLine(buffer.viewportY);
    // Only a "\u276F" prompt line counts: a click on other dim rows (tool output) could fold them open.
    return !!line && /^\s*\u276F\s*\S/.test(line.translateToString(true));
  }

  function surfaceCellPoint(col, row) {
    var rect = surface.getBoundingClientRect();
    if (!rect || !rect.height || !term.rows || !term.cols) return null;
    return { x: rect.left + (rect.width / term.cols) * (col + 0.5), y: rect.top + (rect.height / term.rows) * (row + 0.5) };
  }

  function sendClaudeWheel(lines) {
    var point = surfaceCellPoint(Math.floor(term.cols / 2), Math.floor(term.rows / 2));
    var bytes = point ? buildMouseWheelSequence(lines, point.x, point.y) : '';
    if (bytes) notify({ type: 'terminal-input', bytes: bytes });
    return !!bytes;
  }

  function clickClaudePromptHeader() {
    var point = surfaceCellPoint(6, 0);
    var bytes = point ? buildMouseClickInput(point.x, point.y) : '';
    if (bytes) notify({ type: 'terminal-input', bytes: bytes });
    return !!bytes;
  }

  // Claude shows the header only after at least one tick up from the bottom. So: click it if it is there; else
  // scroll one tick, let Claude redraw, and click it if it appeared. If it did not (the prompt is still in view),
  // scroll that tick back so nothing moved, and bump.
  var CLAUDE_REDRAW_WAIT_MS = 250;
  function jumpToClaudePrompt() {
    if (!term || !surface || !isClickMouseTrackingMode(getMouseTrackingMode())) return false;
    if (claudePromptHeaderShown()) return clickClaudePromptHeader();
    if (!sendClaudeWheel(-1)) return false;
    setTimeout(function() {
      if (claudePromptHeaderShown()) {
        clickClaudePromptHeader();
      } else {
        sendClaudeWheel(1);
        notify({ type: 'haptic', kind: 'edge-bump' });
      }
    }, CLAUDE_REDRAW_WAIT_MS);
    return true;
  }

  function jumpToLastPrompt() {
    return jumpToClaudePrompt() || scrollToLastPrompt();
  }

  function scrollToLastPrompt() {
    if (!term || !term.buffer || !term.buffer.active) return false;
    var buffer = term.buffer.active;
    var last = buffer.length - 1;
    // Escapes, not literal glyphs: the page source must stay ASCII (\u2500/\u2501 box rules, \u276F the prompt).
    var rule = /^\s*[\u2500\u2501]{12,}/;
    // The input box's top rule: the higher of the last two rules near the bottom (or the only one).
    var rules = [];
    for (var row = last; row >= Math.max(0, last - 40) && rules.length < 2; row--) {
      if (rule.test(promptJumpLineText(buffer, row))) rules.push(row);
    }
    var searchFrom = rules.length ? rules[rules.length - 1] - 1 : last;
    var prompt = /^\s*(\u276F|>)\s+\S/;
    for (var r = searchFrom; r >= 0; r--) {
      if (prompt.test(promptJumpLineText(buffer, r))) {
        try { term.scrollToLine(Math.max(0, r - 1)); } catch (e) { return false; }
        return true;
      }
    }
    return false;
  }
`
