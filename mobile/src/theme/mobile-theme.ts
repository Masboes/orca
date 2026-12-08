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

  // Material 3 tonal roles. Dark values come from the same warm-paper seed as
  // the light scheme (see lightColors); legacy tokens above stay for old screens.
  surfaceDim: '#141310',
  surfaceContainerLowest: '#0f0e0b',
  surfaceContainerLow: '#1d1b18',
  surfaceContainer: '#211f1c',
  surfaceContainerHigh: '#2b2a26',
  surfaceContainerHighest: '#363531',
  onSurface: '#e6e2dc',
  onSurfaceVariant: '#cbc6bb',
  outline: '#959086',
  outlineVariant: '#49473e',
  primary: '#d8c3ab',
  onPrimary: '#3b2e1d',
  primaryContainer: '#534432',
  onPrimaryContainer: '#f5dfc6',
  secondaryContainer: '#4d4639',
  onSecondaryContainer: '#ede1cf',
  tertiaryContainer: '#40493f',
  onTertiaryContainer: '#dbe5d7',
  errorContainer: '#71352b',
  onErrorContainer: '#ffdad4',
  recording: '#c3806f',
  recordingContainer: '#5c2f26',
  onRecordingContainer: '#ffdad2',
  inverseSurface: '#e6e2dc',
  inverseOnSurface: '#32302d',
  scrim: 'rgba(0,0,0,0.5)',
  // Pressed state layer: onSurface at 10% (M3 pressed opacity).
  pressedLayer: 'rgba(230,226,220,0.10)'
} as const

// Every palette exposes exactly the dark palette's tokens, so a screen can read
// any token without checking which theme is active.
export type ThemeColors = Record<keyof typeof darkColors, string>

export type ThemeName = 'light' | 'dark'

// Material 3 scheme from a warm-paper seed, generated with Google's
// material-color-utilities (HCT): neutrals hue 105 chroma 1.8, primary hue 85
// chroma 10, secondary hue 92 chroma 7, tertiary sage hue 150. The legacy
// tokens map onto the tonal roles, so every screen picks up the same ramp.
export const lightColors: ThemeColors = {
  bgBase: '#fdf9f4', // surface (N98)
  bgPanel: '#f7f3ef', // surfaceContainerLow (N96)
  bgRaised: '#ece7e3', // surfaceContainerHigh (N92)
  // Between surfaceContainerHighest and outlineVariant: dividers stay quiet,
  // because M3 Expressive separates with tone and gaps before lines.
  borderSubtle: '#e3dfd9',
  editorSurface: '#fefcf9',

  surfaceTranslucent: 'rgba(29,27,24,0.04)',
  bubbleUser: '#f1ede9',
  surfaceElevated: '#ffffff',
  bgBaseFade: 'rgba(253,249,244,0)',

  textPrimary: '#1c1b19', // onSurface
  textSecondary: '#49473f', // onSurfaceVariant
  textMuted: '#5b5952', // NV38: the lightest tone that keeps 4.5:1 on surfaceContainerHigh

  // Solid primary action fill: inverseSurface, a warm near-black.
  surfaceBright: '#31302e',

  // A slate blue at tone 40, so links and selection read as "accent" without
  // the saturated web blue.
  accentBlue: '#4a5e87',
  onAccent: '#ffffff',

  // Status hues at tone 40, chroma held near 40 so they sit with the paper.
  statusGreen: '#3f683b',
  statusAmber: '#855303',
  statusRed: '#984538',
  mergeGreen: '#3f683b',
  onMergeGreen: '#ffffff',
  statusPurple: '#655785',
  gitDecorationAdded: '#3f683b',
  gitDecorationDeleted: '#984538',
  diffAddedBg: 'rgba(63, 104, 59, 0.12)',
  diffDeletedBg: 'rgba(152, 69, 56, 0.12)',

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
  terminalBg: '#fdf9f4',

  surfaceDim: '#ddd9d5',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f7f3ef',
  surfaceContainer: '#f1ede9',
  surfaceContainerHigh: '#ece7e3',
  surfaceContainerHighest: '#e6e2de',
  onSurface: '#1c1b19',
  onSurfaceVariant: '#49473f',
  outline: '#7a776f',
  outlineVariant: '#cac6bc',
  primary: '#675d4b',
  onPrimary: '#ffffff',
  primaryContainer: '#efe1ca',
  onPrimaryContainer: '#4f4635',
  secondaryContainer: '#eae1d2',
  onSecondaryContainer: '#4b463b',
  tertiaryContainer: '#dbe5d7',
  onTertiaryContainer: '#40493f',
  // Hue 32 at chroma 7: an error notice reads warm, not pink.
  errorContainer: '#f3ded9',
  onErrorContainer: '#71352b',
  // Recording: a desaturated terracotta (hue 32, chroma 30), clear but calm.
  recording: '#975b4c',
  recordingContainer: '#ffe2db',
  onRecordingContainer: '#6d3a2e',
  inverseSurface: '#31302e',
  inverseOnSurface: '#f4f0ec',
  scrim: 'rgba(29,27,24,0.32)',
  pressedLayer: 'rgba(29,27,24,0.10)'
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
  row: 12,
  card: 16,
  button: 12,
  input: 12,
  camera: 12,
  // Large containers (the composer) — soft enough to read as a rounded card
  // rather than a boxed-in field.
  surface: 22
} as const

export const typography = {
  titleSize: 18,
  bodySize: 14,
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
