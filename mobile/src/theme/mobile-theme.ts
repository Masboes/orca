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
  // Terracotta for the one live state (recording). Rare by design: if clay is everywhere it marks nothing.
  accentClay: '#d08a6e',
  // Solid, not alpha: it fills keys that float over the terminal, which must not show through.
  accentClaySoft: '#3a2a24',
  // An off switch's track: deep enough that a paper thumb still shows its edge on it.
  controlTrack: '#3a3a3a',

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
  terminalBg: '#1a1b26'
} as const

// Every palette exposes exactly the dark palette's tokens, so a screen can read
// any token without checking which theme is active.
export type ThemeColors = Record<keyof typeof darkColors, string>

export type ThemeName = 'light' | 'dark'

// Surfaces invert so bgRaised stays the surface closest to the reader. Status
// and syntax hues darken rather than carry over — the dark tints are picked for
// #111111 and wash out on white. Syntax follows VS Code Light+.
export const lightColors: ThemeColors = {
  // Paper on paper: a parchment page with lighter card stock on top, edged by warm hairlines rather
  // than shadows. Pure white would read as a screen; these read as a page.
  bgBase: '#f6f4ee',
  bgPanel: '#fcfbf8',
  bgRaised: '#ebe8df',
  borderSubtle: '#e3dfd3',
  editorSurface: '#fdfcfa',

  surfaceTranslucent: 'rgba(60,50,30,0.04)',
  bubbleUser: '#edeae1',
  surfaceElevated: '#fefdfb',
  bgBaseFade: 'rgba(246,244,238,0)',

  // Warm ink, never pure black: the greys keep a little brown so they sit on the paper.
  textPrimary: '#1f1e1b',
  textSecondary: '#4d4a43',
  textMuted: '#69655c',

  // The dark counterpart is a near-white fill on a dark screen; here the same
  // "solid primary action" role needs a near-black fill instead.
  surfaceBright: '#262420',

  // A dusty sky blue: links and focus still read as blue without the screen-blue glare.
  accentBlue: '#3a6896',
  onAccent: '#ffffff',
  accentClay: '#b0603f',
  accentClaySoft: '#f3e5dc',
  controlTrack: '#d8d3c6',

  // Earth tones (olive, ochre, brick) instead of traffic-light hues, so a status reads without shouting.
  statusGreen: '#4d7337',
  statusAmber: '#94600f',
  statusRed: '#ad3b2a',
  mergeGreen: '#4d7337',
  onMergeGreen: '#ffffff',
  statusPurple: '#765596',
  gitDecorationAdded: '#4d7337',
  gitDecorationDeleted: '#ad3b2a',
  diffAddedBg: 'rgba(77, 115, 55, 0.11)',
  diffDeletedBg: 'rgba(173, 59, 42, 0.10)',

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
  terminalBg: '#f6f4ee'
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
  card: 16,
  button: 8,
  input: 8,
  camera: 8,
  // Large containers (the composer) — soft enough to read as a rounded card
  // rather than a boxed-in field.
  surface: 22
} as const

export const typography = {
  titleSize: 18,
  bodySize: 14,
  metaSize: 12,
  monoFamily: 'monospace' as const,
  // Lora, registered in app/_layout.tsx; these names must match the useFonts keys. Agent prose and
  // display titles only: a serif in buttons and tabs reads as costume rather than design.
  serifFamily: 'Lora_400Regular' as const,
  serifItalicFamily: 'Lora_400Regular_Italic' as const,
  serifMediumFamily: 'Lora_500Medium' as const,
  serifSemiBoldFamily: 'Lora_600SemiBold' as const,
  serifBoldFamily: 'Lora_700Bold' as const
} as const
