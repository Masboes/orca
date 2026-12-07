// WebGL loss and visibility recovery injected into the terminal WebView IIFE.
// It closes over term, terminalGeneration, theme state, and xterm's addon global.
export const TERMINAL_WEBGL_RECOVERY_JS = `
  function refreshTerminalSurface() {
    if (!term) return;
    try { term.refresh(0, Math.max(0, term.rows - 1)); } catch (e) {}
  }

  // Why: Android can restore a stale GPU surface on resume (old glyphs stay until a scroll). Rebuild the glyph
  // atlas and repaint every row now, after two frames and once more shortly after, so a slow restore is caught.
  // Why: xterm pauses drawing while an IntersectionObserver says the terminal is off screen, and a refresh then
  // only marks rows dirty. Android may never report "visible" again after the app resumes, so new output stays
  // undrawn until a scroll changes the layout. Lift the pause ourselves; xterm then repaints the dirty rows.
  function wakeTerminalRenderer() {
    var renderService = term && term._core && term._core._renderService;
    if (renderService && renderService._isPaused && renderService._handleIntersectionChange) {
      try { renderService._handleIntersectionChange({ isIntersecting: true, intersectionRatio: 1 }); } catch (e) {}
    }
  }

  // Why: xterm pauses drawing whenever its IntersectionObserver reports the terminal off screen. In the Android
  // WebView that signal goes stale (after a resume, and at random while open), leaving new output undrawn until a
  // touch changes the layout. The app knows for sure which pane is visible, so it decides: the observer's
  // callback is rerouted to report the app's verdict instead.
  var hostVisible = true;

  function bindRendererVisibility() {
    var renderService = term && term._core && term._core._renderService;
    if (!renderService || !renderService._handleIntersectionChange || renderService.orcaVisibilityBound) return;
    var original = renderService._handleIntersectionChange.bind(renderService);
    renderService._handleIntersectionChange = function() {
      original({ isIntersecting: hostVisible, intersectionRatio: hostVisible ? 1 : 0 });
    };
    renderService.orcaVisibilityBound = true;
    renderService._handleIntersectionChange();
  }

  function setHostVisible(visible) {
    hostVisible = !!visible;
    var renderService = term && term._core && term._core._renderService;
    if (renderService && renderService._handleIntersectionChange) {
      try { renderService._handleIntersectionChange(); } catch (e) {}
    }
    if (hostVisible) repaintTerminalSurfaceSoon();
  }

  // Why: Android's WebView can stop producing frames while JS keeps running, so new output stays undrawn until
  // a touch. After output, expect a frame within a moment; if none comes, ask the app to nudge the native view.
  var frameWatchPending = false;
  function watchForFrame() {
    if (frameWatchPending || !hostVisible) return;
    frameWatchPending = true;
    var framed = false;
    requestAnimationFrame(function() { framed = true; });
    setTimeout(function() {
      frameWatchPending = false;
      if (!framed) notify({ type: 'frame-stall' });
    }, 600);
  }

  function repaintTerminalSurfaceSoon() {
    watchForFrame();
    wakeTerminalRenderer();
    try { if (webglAddon && webglAddon.clearTextureAtlas) webglAddon.clearTextureAtlas(); } catch (e) {}
    refreshTerminalSurface();
    requestAnimationFrame(function() { requestAnimationFrame(refreshTerminalSurface); });
    setTimeout(function() {
      wakeTerminalRenderer();
      try { if (webglAddon && webglAddon.clearTextureAtlas) webglAddon.clearTextureAtlas(); } catch (e) {}
      refreshTerminalSurface();
    }, 300);
  }

  function cancelWebglContextRecovery() {
    if (!webglRecoveryTimer) return;
    clearTimeout(webglRecoveryTimer);
    webglRecoveryTimer = null;
  }

  function attachWebglAddon(allowRecovery) {
    if (!term || !window.WebglAddon || !window.WebglAddon.WebglAddon) return false;
    var addon = null;
    try {
      addon = new window.WebglAddon.WebglAddon();
      webglAddon = addon;
      if (addon.onContextLoss) addon.onContextLoss(function() {
        if (webglAddon !== addon) return;
        flog('webgl-context-loss', { retry: allowRecovery });
        webglAddon = null;
        try { addon.dispose(); } catch (e) {}
        refreshTerminalSurface();
        if (!allowRecovery) return;
        // Why: one delayed retry handles transient iOS context loss without
        // entering a GPU crash loop; a second loss stays on the DOM renderer.
        cancelWebglContextRecovery();
        var recoveryTerm = term;
        var recoveryGeneration = terminalGeneration;
        webglRecoveryTimer = setTimeout(function() {
          webglRecoveryTimer = null;
          if (term !== recoveryTerm || terminalGeneration !== recoveryGeneration) return;
          attachWebglAddon(false);
        }, 100);
      });
      term.loadAddon(addon);
      if (!allowRecovery) {
        try { if (addon.clearTextureAtlas) addon.clearTextureAtlas(); } catch (e) {}
        refreshTerminalSurface();
      }
      return true;
    } catch (e) {
      flog('webgl-attach-failed', { retry: !allowRecovery, message: String(e) });
      if (webglAddon === addon) webglAddon = null;
      try { if (addon) addon.dispose(); } catch (disposeError) {}
      refreshTerminalSurface();
      return false;
    }
  }

  document.addEventListener('visibilitychange', function() {
    if (document.visibilityState !== 'visible') return;
    // Why: iOS may restore the xterm model while discarding GPU pixels/theme
    // paint state, so visibility must rebuild the atlas and repaint every row.
    applyTerminalTheme(terminalThemeInput);
    repaintTerminalSurfaceSoon();
  });
`
