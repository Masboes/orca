// Tells the app while the user scrolls the terminal (scrollback or a TUI's wheel), so the dictation pad can fade
// out of the way; "inactive" follows a short pause after the last scroll step.
export const TERMINAL_SCROLL_ACTIVITY_JS = String.raw`
  var scrollActive = false;
  var scrollActivityTimer = null;
  var scrollActiveSentAt = 0;

  function markScrollActivity() {
    var now = Date.now();
    // Repeated every 500 ms while scrolling, so the app's fallback timeout never ends a long scroll early.
    if (!scrollActive || now - scrollActiveSentAt > 500) {
      scrollActive = true;
      scrollActiveSentAt = now;
      notify({ type: 'scroll-activity', active: true });
    }
    if (scrollActivityTimer) clearTimeout(scrollActivityTimer);
    scrollActivityTimer = setTimeout(function() {
      scrollActive = false;
      scrollActivityTimer = null;
      notify({ type: 'scroll-activity', active: false });
    }, 450);
  }
`
