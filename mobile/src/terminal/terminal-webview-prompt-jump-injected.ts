// "To my last message": scrolls the terminal to the user's latest prompt in a Claude Code transcript, so a long
// answer can be read from its start. Claude Code has no such shortcut; the page has the whole buffer, so it finds
// the "❯ …" (older: "> …") line above the input box, which is fenced by horizontal rules at the bottom.
export const TERMINAL_PROMPT_JUMP_JS = String.raw`
  function promptJumpLineText(buffer, row) {
    var line = buffer.getLine(row);
    return line ? line.translateToString(true) : '';
  }

  function scrollToLastPrompt() {
    if (!term || !term.buffer || !term.buffer.active) return false;
    var buffer = term.buffer.active;
    var last = buffer.length - 1;
    var rule = /^\s*[─━]{12,}/;
    // The input box's top rule: the higher of the last two rules near the bottom (or the only one).
    var rules = [];
    for (var row = last; row >= Math.max(0, last - 40) && rules.length < 2; row--) {
      if (rule.test(promptJumpLineText(buffer, row))) rules.push(row);
    }
    var searchFrom = rules.length ? rules[rules.length - 1] - 1 : last;
    var prompt = /^\s*(❯|>)\s+\S/;
    for (var r = searchFrom; r >= 0; r--) {
      if (prompt.test(promptJumpLineText(buffer, r))) {
        try { term.scrollToLine(Math.max(0, r - 1)); } catch (e) { return false; }
        return true;
      }
    }
    return false;
  }
`
