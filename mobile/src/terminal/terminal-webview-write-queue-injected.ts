// The terminal page's write queue: output and size changes reach xterm one at a time, in order.
// Injected into XTERM_HTML; closes over term, ready, terminalGeneration and the queue state there.
export const TERMINAL_WRITE_QUEUE_JS = `
  function resetWriteQueue() {
    writeQueue = [];
    writeQueueHead = 0;
  }

  function enqueueWriteBoundary(callback) {
    writeQueue.push(callback);
  }

  function nextQueuedWrite() {
    if (writeQueueHead >= writeQueue.length) {
      resetWriteQueue();
      return undefined;
    }
    var next = writeQueue[writeQueueHead];
    writeQueueHead++;
    // Why: high-throughput terminals can enqueue faster than xterm parses;
    // compact consumed slots so drain work stays O(1) without retaining old chunks.
    if (writeQueueHead > 128 && writeQueueHead * 2 > writeQueue.length) {
      writeQueue = writeQueue.slice(writeQueueHead);
      writeQueueHead = 0;
    }
    return next;
  }

  function pumpWrites(gen) {
    if (!ready || !term || writesDraining || gen !== terminalGeneration) return;
    var next = nextQueuedWrite();
    // Why: a status-dot selector chunk can normalize to ''; xterm's flushSync stops at '' and drops its callback.
    while (next === '') next = nextQueuedWrite();
    if (typeof next !== 'string') {
      if (typeof next === 'function') return next.resizesTerminal ? runSizeChange(next, gen) : (next(), pumpWrites(gen));
      var callbacks = afterDrainCallbacks;
      afterDrainCallbacks = [];
      for (var i = 0; i < callbacks.length; i++) callbacks[i]();
      return;
    }
    writesDraining = true;
    // Why: xterm.write() parses asynchronously. Row adjustment/resizing must
    // wait until replayed SGR attributes have landed in the buffer.
    term.write(next, function() {
      if (gen !== terminalGeneration) return;
      writesDraining = false;
      pumpWrites(gen);
    });
  }

  // Why: xterm runs a write callback before it moves past that chunk, and term.resize() flushes its write
  // buffer: inside the callback that parses the chunk again and drains the rest of our queue at the old size
  // before the resize lands. Run size changes after xterm's write loop; later writes wait (writesDraining).
  function runSizeChange(change, gen) {
    writesDraining = true;
    Promise.resolve().then(function() {
      if (gen !== terminalGeneration) return;
      try {
        change();
      } catch (e) {
        reportEngineError('terminal resize failed', e, false);
      } finally {
        writesDraining = false;
        pumpWrites(gen);
      }
    });
  }

  function afterWritesDrained(callback) {
    afterDrainCallbacks.push(callback);
    pumpWrites(terminalGeneration);
  }
`
