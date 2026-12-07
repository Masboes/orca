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

  // Material 3 tonal roles (dark tones of the same warm-gray palettes as the light scheme).
  surface: '#151310',
  surfaceContainerLowest: '#100e0b',
  surfaceContainerLow: '#1d1b18',
  surfaceContainer: '#211f1c',
  surfaceContainerHigh: '#2c2a26',
  surfaceContainerHighest: '#373431',
  onSurface: '#e7e2dc',
  onSurfaceVariant: '#cbc6bd',
  outline: '#959088',
  outlineVariant: '#494640',
  primary: '#d7c3b0',
  onPrimary: '#3a2e21',
  primaryContainer: '#524436',
  onPrimaryContainer: '#f4dfcb',
  secondaryContainer: '#4d453f',
  onSecondaryContainer: '#ece0d7',
  inverseSurface: '#e7e2dc',
  inverseOnSurface: '#32302c',
  recording: '#ffb4a7',
  recordingContainer: '#603e39',
  onRecordingContainer: '#ffdad4',
  scrim: 'rgba(0,0,0,0.32)'
} as const

// Every palette exposes exactly the dark palette's tokens, so a screen can read
// any token without checking which theme is active.
export type ThemeColors = Record<keyof typeof darkColors, string>

export type ThemeName = 'light' | 'dark'

// Surfaces invert so bgRaised stays the surface closest to the reader. Status
// and syntax hues darken rather than carry over — the dark tints are picked for
// #111111 and wash out on white. Syntax follows VS Code Light+.
// Light scheme: Material 3 tonal roles from warm-gray palettes, generated with material-color-utilities
// (neutral hue 95 / chroma 2.5, neutral-variant chroma 4, primary hue 70 / chroma 10, secondary chroma 5).
// Low chroma on purpose: the paper stays paper, and the one tint is a quiet taupe. The legacy tokens
// below map onto these roles, so screens that predate them shift with the scheme.
const lightRoles = {
  surface: '#fef8f3',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f8f3ed',
  surfaceContainer: '#f2ede7',
  surfaceContainerHigh: '#ede7e2',
  surfaceContainerHighest: '#e7e2dc',
  onSurface: '#1d1b18',
  onSurfaceVariant: '#494640',
  outline: '#7b776f',
  outlineVariant: '#cbc6bd',
  primary: '#6b5c4c',
  onPrimary: '#ffffff',
  primaryContainer: '#f4dfcb',
  onPrimaryContainer: '#524436',
  secondaryContainer: '#ece0d7',
  onSecondaryContainer: '#4d453f',
  inverseSurface: '#32302c',
  inverseOnSurface: '#f5f0ea',
  // Recording is the error hue at low chroma: clearly "on air", never an alarm.
  recording: '#a55245',
  recordingContainer: '#f6e0db',
  onRecordingContainer: '#603e39',
  scrim: 'rgba(29,27,24,0.32)'
} as const

export const lightColors: ThemeColors = {
  ...lightRoles,
  bgBase: lightRoles.surface,
  bgPanel: lightRoles.surfaceContainerLow,
  bgRaised: lightRoles.surfaceContainerHigh,
  // Between surfaceDim and outlineVariant: dividers stay a whisper on paper.
  borderSubtle: '#e2ddd6',
  editorSurface: '#fffbf7',

  surfaceTranslucent: 'rgba(29,27,24,0.04)',
  bubbleUser: lightRoles.surfaceContainerHigh,
  surfaceElevated: lightRoles.surfaceContainerLowest,
  bgBaseFade: 'rgba(254,248,243,0)',

  textPrimary: lightRoles.onSurface,
  textSecondary: lightRoles.onSurfaceVariant,
  // Neutral-variant tone 40: the outline role is too faint for text on the raised containers.
  textMuted: '#625e57',

  // The dark counterpart is a near-white fill on a dark screen; here the same
  // "solid primary action" role needs a near-black fill instead.
  surfaceBright: lightRoles.onSurface,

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
  terminalBg: lightRoles.surface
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

// Material 3 shape scale (dp). Expressive pairs a round resting shape with a squarer pressed one.
export const shape = {
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  largeIncreased: 20,
  extraLarge: 28,
  full: 999
} as const

// Material 3 type scale on the system sans (Roboto / One UI). Sizes and line heights in sp.
export const type = {
  headlineMedium: { fontSize: 28, lineHeight: 36, fontWeight: '400' },
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '400' },
  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '400' },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '500', letterSpacing: 0.15 },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400', letterSpacing: 0.25 },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0.25 },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0.4 },
  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '500', letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '500', letterSpacing: 0.5 },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '500', letterSpacing: 0.5 }
} as const

// Material 3 "standard" motion springs as reanimated configs (damping = 2·ratio·√stiffness, mass 1).
// Standard rather than expressive: ratio 0.9 settles without the bounce, which suits the calm look.
export const motion = {
  spatialFast: { stiffness: 1400, damping: 67, mass: 1 },
  spatialDefault: { stiffness: 700, damping: 48, mass: 1 },
  effectsFast: { stiffness: 3800, damping: 123, mass: 1 }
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
