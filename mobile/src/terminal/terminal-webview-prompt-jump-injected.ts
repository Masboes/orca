// "To my last message". Claude Code's fullscreen mode (alt screen, mouse on) keeps its own transcript and has no
// key for this, but its top row is a dim header with the latest prompt scrolled out of view, and a click on it
// jumps there: so the page sends a mouse click on that row. Without mouse tracking (classic scrollback) it scrolls
// the terminal to the last "❯ …" (older: "> …") line above the input box, fenced by horizontal rules.
export const TERMINAL_PROMPT_JUMP_JS = String.raw`
  function promptJumpLineText(buffer, row) {
    var line = buffer.getLine(row);
    return line ? line.translateToString(true) : '';
  }

  function clickClaudePromptHeader() {
    if (!term || !surface || !isClickMouseTrackingMode(getMouseTrackingMode())) return false;
    var rect = surface.getBoundingClientRect();
    if (!rect || !rect.height || !term.rows || !term.cols) return false;
    var cellHeight = rect.height / term.rows;
    var cellWidth = rect.width / term.cols;
    var bytes = buildMouseClickInput(rect.left + cellWidth * 6.5, rect.top + cellHeight * 0.5);
    if (!bytes) return false;
    notify({ type: 'terminal-input', bytes: bytes });
    return true;
  }

  function jumpToLastPrompt() {
    return clickClaudePromptHeader() || scrollToLastPrompt();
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
