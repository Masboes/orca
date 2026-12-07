// Frosted glass under the dictation pad's keys, drawn by the WebView's own compositor (backdrop-filter), so the
// terminal behind each key is blurred without Android's view-blur library, which crashed over this WebView.
export const TERMINAL_PAD_GLASS_JS = String.raw`
  var padGlassLayer = null;

  function setPadGlass(circles) {
    if (!padGlassLayer) {
      padGlassLayer = document.createElement('div');
      padGlassLayer.id = 'pad-glass';
      padGlassLayer.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:40;';
      document.body.appendChild(padGlassLayer);
    }
    padGlassLayer.textContent = '';
    if (!circles || !circles.length) return;
    for (var i = 0; i < circles.length; i++) {
      var c = circles[i];
      if (!c || typeof c.x !== 'number' || typeof c.y !== 'number' || typeof c.r !== 'number') continue;
      var pane = document.createElement('div');
      // A soft radial mask instead of border-radius: Android's compositor drew the rounded blur clip as a polygon
      // (a visible octagon), while a mask is per-pixel smooth and feathers into the key's rim.
      var mask = 'radial-gradient(circle closest-side, #000 86%, rgba(0,0,0,0.6) 94%, transparent 100%)';
      pane.style.cssText =
        'position:absolute;' +
        'left:' + (c.x - c.r) + 'px;top:' + (c.y - c.r) + 'px;' +
        'width:' + (2 * c.r) + 'px;height:' + (2 * c.r) + 'px;' +
        'background:rgba(250,249,245,0.22);' +
        '-webkit-mask-image:' + mask + ';mask-image:' + mask + ';' +
        '-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);';
      padGlassLayer.appendChild(pane);
    }
  }
`
