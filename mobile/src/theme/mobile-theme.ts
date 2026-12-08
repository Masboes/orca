// Orca mobile design tokens.
//
// The dark palette matches the desktop graphite/dark palette; the light palette
// mirrors it token-for-token so screens never need to know which one is active.
// All screen files should import from here instead of using inline hex values.

export const darkColors = {
  bgBase: '#111111',
  bgPanel: '#1a1a1a',
  bgRaised: '#242424',
  borderSubtle: '#2a2a2a',
  editorSurface: '#1e1e1e',

  // Subtle lift over whatever sits behind it, for surfaces that overlay the
  // scroll background rather than replace it. Alpha, not a flat color, so it
  // composites over both bgBase and bgPanel.
  surfaceTranslucent: 'rgba(255,255,255,0.05)',

  // Sent-message fill. Quiet on purpose — your own message is not the thing you
  // came back to read, so it recedes and lets the reply hold the page.
  bubbleUser: 'rgba(255,255,255,0.08)',

  // Surfaces that sit above the page and hold input: the composer, cards.
  // Elevation moves toward the light in both themes, so a raised surface reads
  // as nearer rather than as a darker well cut into the page.
  surfaceElevated: '#212121',

  // bgBase at zero alpha. Gradients must end here rather than on 'transparent',
  // which is rgba(0,0,0,0) — interpolating to it drags the midtones through
  // black and dirties the fade.
  bgBaseFade: 'rgba(17,17,17,0)',

  textPrimary: '#e0e0e0',
  textSecondary: '#a1a1a1',
  textMuted: '#8c8c8c',

  // Crisp near-white surface for the single primary action on a screen (the
  // worktree FAB). Brighter than textPrimary so it reads as a solid button, not
  // disabled chrome, while staying monochrome (STYLEGUIDE: color is for state).
  surfaceBright: '#f5f5f5',

  accentBlue: '#3b82f6',
  // Text/icon color on a filled accent (accentBlue) button, where the muted
  // textPrimary would lack contrast against the saturated fill.
  onAccent: '#ffffff',

  statusGreen: '#22c55e',
  statusAmber: '#f59e0b',
  statusRed: '#ef4444',
  // Merge CTA fill + its on-fill text, mirroring the desktop ChecksPanel's
  // bg-green-600 "Squash and merge" button (green-600 / white).
  mergeGreen: '#16a34a',
  onMergeGreen: '#ffffff',
  // Merged-PR purple, mirroring the desktop ReviewIcon's purple-400/70 tone.
  statusPurple: '#a78bfa',
  gitDecorationAdded: '#81b88b',
  gitDecorationDeleted: '#c74e39',
  diffAddedBg: 'rgba(129, 184, 139, 0.1)',
  diffDeletedBg: 'rgba(199, 78, 57, 0.11)',

  syntaxComment: '#6a9955',
  syntaxKeyword: '#569cd6',
  syntaxString: '#ce9178',
  syntaxNumber: '#b5cea8',
  syntaxType: '#4ec9b0',
  syntaxFunction: '#dcdcaa',
  syntaxVariable: '#9cdcfe',
  syntaxMeta: '#c586c0',

  // Terminal WebView background (Tokyonight) — separate from app chrome
  terminalBg: '#1a1b26',

  // Inset-grouped screens: the ground one step back, the cards one step forward.
  groupedBg: '#0c0c0c',
  groupedCard: '#1c1c1b',

  // The control layer (toolbars, sheets, pad keys) floats over content as one glass
  // material. No real blur outside the terminal WebView, so it is a translucent fill,
  // a hairline rim and a light top edge.
  glassFill: 'rgba(40,40,38,0.88)',
  glassFillClear: 'rgba(40,40,38,0)',
  glassFillDense: '#1e1e1d',
  glassRim: 'rgba(255,255,255,0.10)',
  glassHighlight: 'rgba(255,255,255,0.08)',
  glassHighlightFade: 'rgba(255,255,255,0)',
  glassPressed: 'rgba(255,255,255,0.10)',
  rowSelected: 'rgba(255,255,255,0.07)',
  // Shadow tint: depth reads as distance, never as a dark halo.
  glassShadow: 'rgba(0,0,0,0.35)',
  sheetBackdrop: 'rgba(0,0,0,0.45)',
  // The chosen segment of a segmented control.
  selectionFill: 'rgba(255,255,255,0.14)',

  // Switches: a white thumb on a quiet track, inked when on. Monochrome, as color is for state.
  switchTrackOff: '#3a3a38',
  switchTrackOn: '#d8d6cf',
  switchThumb: '#f5f5f5',

  // The mic while recording: a calm red fill with a white glyph, like Voice Memos.
  recordingFill: '#b5534a',
  onRecording: '#ffffff'
} as const

// Every palette exposes exactly the dark palette's tokens, so a screen can read
// any token without checking which theme is active.
export type ThemeColors = Record<keyof typeof darkColors, string>

export type ThemeName = 'light' | 'dark'

// Surfaces invert so bgRaised stays the surface closest to the reader. Status
// and syntax hues darken rather than carry over — the dark tints are picked for
// #111111 and wash out on white. Syntax follows VS Code Light+.
export const lightColors: ThemeColors = {
  // Warm off-white rather than pure white: a paper tone is easier to read for
  // long stretches and keeps the greys from going blue.
  bgBase: '#faf9f5',
  bgPanel: '#f5f4ee',
  bgRaised: '#ebe9e1',
  borderSubtle: '#e0ded4',
  editorSurface: '#fdfcfa',

  surfaceTranslucent: 'rgba(0,0,0,0.04)',
  bubbleUser: '#efede5',
  surfaceElevated: '#ffffff',
  bgBaseFade: 'rgba(250,249,245,0)',

  textPrimary: '#1a1a1a',
  textSecondary: '#4a4a4a',
  textMuted: '#5f5f5f',

  // The dark counterpart is a near-white fill on a dark screen; here the same
  // "solid primary action" role needs a near-black fill instead.
  surfaceBright: '#1a1a1a',

  accentBlue: '#2563eb',
  onAccent: '#ffffff',

  statusGreen: '#15803d',
  statusAmber: '#b45309',
  statusRed: '#dc2626',
  mergeGreen: '#15803d',
  onMergeGreen: '#ffffff',
  statusPurple: '#7c3aed',
  gitDecorationAdded: '#2e7d32',
  gitDecorationDeleted: '#b3261e',
  diffAddedBg: 'rgba(46, 125, 50, 0.12)',
  diffDeletedBg: 'rgba(179, 38, 30, 0.12)',

  syntaxComment: '#008000',
  syntaxKeyword: '#0000ff',
  syntaxString: '#a31515',
  syntaxNumber: '#098658',
  syntaxType: '#267f99',
  syntaxFunction: '#795e26',
  syntaxVariable: '#001080',
  syntaxMeta: '#af00db',

  // Matches the page rather than staying dark. In terminal mode the terminal is
  // the whole screen, so a dark pane under a light app reads as a bug, not as
  // the convention it is when the terminal is one pane among several.
  terminalBg: '#faf9f5',

  groupedBg: '#f3f1ea',
  groupedCard: '#fffefb',

  // Warm white, never blue-white; the rim is a brown-grey so it stays in the paper family.
  glassFill: 'rgba(255,254,251,0.86)',
  // The fill at zero alpha: a fade into glass must not pass through grey.
  glassFillClear: 'rgba(255,254,251,0)',
  // Sheets: a shade under the cards they hold, so white rows lift off it. Opaque: no toolbar ghosts through.
  glassFillDense: '#f6f4ee',
  glassRim: 'rgba(84,70,44,0.13)',
  glassHighlight: 'rgba(255,255,255,0.95)',
  glassHighlightFade: 'rgba(255,255,255,0)',
  glassPressed: 'rgba(84,70,44,0.09)',
  // The open workspace's row: a warm paper tint, lighter than a press.
  rowSelected: 'rgba(120,96,52,0.075)',
  glassShadow: 'rgba(70,55,30,0.10)',
  sheetBackdrop: 'rgba(40,34,22,0.24)',
  selectionFill: '#ffffff',

  switchTrackOff: '#ccc8bc',
  switchTrackOn: '#3b3934',
  switchThumb: '#ffffff',

  recordingFill: '#bd5a4e',
  onRecording: '#ffffff'
}

const palettes: Record<ThemeName, ThemeColors> = {
  dark: darkColors,
  light: lightColors
}

export function paletteFor(theme: ThemeName): ThemeColors {
  return palettes[theme]
}

// Always light: Mathijs wants the warm paper look whatever the phone's system theme is (Dec 2026). The dark
// palette stays complete for a later choice. Resolved at module scope because the module-scope stylesheets
// capture `colors` on first require.
export const activeTheme: ThemeName = 'light'

export const colors: ThemeColors = paletteFor(activeTheme)

// expo-status-bar's `style` names the *content* color, so a light UI needs the
// dark glyphs and vice versa.
export const statusBarStyle: 'light' | 'dark' = activeTheme === 'light' ? 'dark' : 'light'

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24
} as const

export const radii = {
  row: 8,
  // Inset-grouped cards. Rows inside stay square; only the card is rounded.
  card: 16,
  // A button inside a grouped card (card radius minus its inset), so the shapes nest.
  control: 10,
  // Partial-height sheets float inset from the screen edges: concentric with the display corner.
  sheet: 26,
  capsule: 999,
  button: 8,
  input: 8,
  camera: 8,
  // Large containers (the composer) — soft enough to read as a rounded card
  // rather than a boxed-in field.
  surface: 22
} as const

// Shadows as boxShadow strings, tinted from the palette. Wide and faint: distance, not a halo.
export const depth = {
  // Floating controls: the toolbar groups and the pad keys.
  float: `0 4px 14px ${colors.glassShadow}, 0 1px 2px ${colors.glassShadow}`,
  // Cards that sit on the grouped ground.
  low: `0 1px 2px ${colors.glassShadow}`,
  // Sheets: a broad soft lift off the dimmed page.
  sheet: `0 8px 32px ${colors.glassShadow}`
} as const

export const typography = {
  // One scale, after Apple's text styles, set a step smaller for Roboto on a 411 dp wide phone.
  largeTitleSize: 30,
  titleSize: 18,
  headlineSize: 16,
  bodySize: 14,
  footnoteSize: 13,
  metaSize: 12,
  monoFamily: 'monospace' as const,
  // Agent prose only. UI chrome stays on the system sans — mixing a serif into
  // buttons and tabs reads as costume rather than design. Registered in
  // app/_layout.tsx; these names must match the useFonts keys.
  serifFamily: 'TiemposText_Regular' as const,
  serifItalicFamily: 'TiemposText_RegularItalic' as const,
  serifSemiBoldFamily: 'TiemposText_Semibold' as const,
  serifBoldFamily: 'TiemposText_Bold' as const
} as const
