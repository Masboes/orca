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

  // Inset-grouped screens: the ground sits one step back, cards one step forward.
  groupedBg: '#0e0e0e',
  groupedBgFade: 'rgba(14,14,14,0)',
  groupedCard: '#1c1c1b',

  // Materials: translucent layers with a hairline rim and a soft top light, no blur.
  materialFill: 'rgba(38,38,36,0.86)',
  materialFillThin: 'rgba(255,255,255,0.06)',
  materialRim: 'rgba(255,255,255,0.09)',
  materialHighlight: 'rgba(255,255,255,0.07)',
  materialHighlightFade: 'rgba(255,255,255,0)',
  // Shadow tint for boxShadow: depth reads as distance, never as a dark halo.
  materialShadow: 'rgba(0,0,0,0.28)',
  sheetBackdrop: 'rgba(0,0,0,0.42)',
  // Selected capsule in a segmented control or tab tile.
  selectionFill: 'rgba(255,255,255,0.12)',

  // The mic while recording: a calm red fill with a white glyph.
  recordingFill: '#b9534b',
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

  groupedBg: '#f2f0e9',
  groupedBgFade: 'rgba(242,240,233,0)',
  groupedCard: '#fdfcf9',

  materialFill: 'rgba(255,254,251,0.78)',
  materialFillThin: 'rgba(253,252,249,0.55)',
  materialRim: 'rgba(70,58,36,0.12)',
  materialHighlight: 'rgba(255,255,255,0.9)',
  materialHighlightFade: 'rgba(255,255,255,0)',
  materialShadow: 'rgba(84,66,36,0.10)',
  sheetBackdrop: 'rgba(40,34,24,0.22)',
  selectionFill: 'rgba(253,252,249,1)',

  recordingFill: '#c9564d',
  onRecording: '#ffffff'
}

const palettes: Record<ThemeName, ThemeColors> = {
  dark: darkColors,
  light: lightColors
}

export function paletteFor(theme: ThemeName): ThemeColors {
  return palettes[theme]
}

// Resolved here, not in a bootstrap module, because the 97 module-scope
// StyleSheet.create calls that read `colors` capture it on first require — this
// is the only placement guaranteed to run first. Required lazily so the
// node-environment tests (vitest.config.ts, no react-native mock) still load.
function detectColorScheme(): ThemeName {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const reactNative = require('react-native') as {
      Appearance?: { getColorScheme?: () => string | null | undefined }
    }
    return reactNative.Appearance?.getColorScheme?.() === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

// The theme resolved for this JS session. Because the module-scope stylesheets
// described above capture their colors on first require, an OS theme change
// mid-session is only picked up on the next cold start.
export const activeTheme: ThemeName = detectColorScheme()

export const colors: ThemeColors = paletteFor(activeTheme)

// expo-status-bar's `style` names the *content* color, so a light UI needs the
// dark glyphs and vice versa.
export const statusBarStyle: 'light' | 'dark' = activeTheme === 'light' ? 'dark' : 'light'

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  // The side margin of inset-grouped screens: cards float clear of the edge.
  gutter: 20,
  xl: 24,
  xxl: 32
} as const

// Continuous, generous corners: capsules for controls, round cards for groups.
export const radii = {
  row: 12,
  card: 20,
  button: 12,
  input: 12,
  camera: 12,
  // Small controls (key chips, segmented items) sit inside a card or bar.
  control: 14,
  // Inset-grouped lists.
  group: 18,
  // Large containers (the composer) — soft enough to read as a rounded card
  // rather than a boxed-in field.
  surface: 22,
  // Bottom sheets: the large rounded top of a card lifted from the screen.
  sheet: 28,
  capsule: 999
} as const

// boxShadow strings: faint, tinted lifts. Android draws them since the new architecture.
export const depth = {
  low: `0px 1px 3px ${colors.materialShadow}`,
  float: `0px 6px 20px ${colors.materialShadow}`
} as const

export const typography = {
  // Screen titles: large and bold, the way a page names itself.
  largeTitleSize: 30,
  titleSize: 18,
  // Rows in inset-grouped lists.
  rowSize: 16,
  bodySize: 14,
  // Section labels above a group.
  sectionSize: 13,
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
