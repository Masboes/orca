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

  // Inset-grouped screens: the ground sits one step back, the cards one step forward.
  groupedBg: '#0f0f0f',
  groupedCard: '#1c1c1b',
  // Hairline between rows and around cards; alpha so it reads on every ground.
  separator: 'rgba(255,255,255,0.09)',

  // Glass for the control layer (toolbar, sheets, pad). No blur outside the terminal WebView, so the
  // material is a translucent fill, a hairline edge, a specular light along the top and a soft lift.
  glassFill: 'rgba(40,40,38,0.88)',
  // glassFill at zero alpha, for fades that end in the glass (not 'transparent', which greys the midtones).
  glassFillFade: 'rgba(40,40,38,0)',
  // Opaque: without blur, a see-through sheet only shows the toolbar behind it as a ghost.
  glassFillSheet: '#1e1e1d',
  // A grouped list inside a sheet, one step back from the sheet.
  sheetGroupFill: '#262625',
  glassEdge: 'rgba(255,255,255,0.10)',
  glassSpecular: 'rgba(255,255,255,0.16)',
  glassSpecularFade: 'rgba(255,255,255,0)',
  glassShadow: 'rgba(0,0,0,0.32)',
  // A control inside glass: pressed, and selected (a toggled key, the active tab).
  glassPressed: 'rgba(255,255,255,0.08)',
  glassSelected: 'rgba(255,255,255,0.13)',
  rowSelected: 'rgba(255,255,255,0.06)',
  sheetBackdrop: 'rgba(0,0,0,0.45)',

  // Recording, the Voice Memos way: a calm red fill and a white glyph, no ring.
  recordingFill: '#b9534b',
  onRecording: '#ffffff',

  // Switches: a round light thumb on a track that is quiet when off and solid when on.
  switchTrackOff: '#3a3a38',
  switchTrackOn: '#8a867e',
  switchThumb: '#f5f5f5'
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

  // Warm near-black with clear steps down, the way label / secondaryLabel / tertiaryLabel step.
  textPrimary: '#1c1b18',
  textSecondary: '#55524b',
  textMuted: '#6b675f',

  // The dark counterpart is a near-white fill on a dark screen; here the same
  // "solid primary action" role needs a near-black fill instead.
  surfaceBright: '#1c1b18',

  accentBlue: '#2563eb',
  onAccent: '#ffffff',

  // Status hues, desaturated: sage, ochre, brick. Still >= 4.5:1 on the paper, but they no longer shout.
  statusGreen: '#3d7a4f',
  statusAmber: '#a4632b',
  statusRed: '#b9534b',
  mergeGreen: '#3d7a4f',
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
  groupedCard: '#fdfcf9',
  separator: 'rgba(72,60,40,0.13)',

  // Warm white glass: on the paper terminal it reads by its edge, its top light and its lift.
  glassFill: 'rgba(253,252,249,0.86)',
  glassFillFade: 'rgba(253,252,249,0)',
  glassFillSheet: '#fbfaf6',
  sheetGroupFill: '#f1efe8',
  glassEdge: 'rgba(72,60,40,0.12)',
  glassSpecular: 'rgba(255,255,255,1)',
  glassSpecularFade: 'rgba(255,255,255,0)',
  // Warm and wide, never a dark halo.
  glassShadow: 'rgba(84,66,40,0.08)',
  glassPressed: 'rgba(72,60,40,0.07)',
  glassSelected: 'rgba(72,60,40,0.10)',
  // A selected row in a list card: lighter than a selected control, so a one-row card is not greyed out.
  rowSelected: 'rgba(72,60,40,0.045)',
  sheetBackdrop: 'rgba(48,40,28,0.2)',

  recordingFill: '#c4554c',
  onRecording: '#ffffff',

  // Dark enough that the white thumb still reads on a white card.
  switchTrackOff: '#cbc6ba',
  // Monochrome, not green: the on state reads by weight, the way the rest of the app keeps color for status.
  switchTrackOn: '#4a463f',
  switchThumb: '#ffffff'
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

export const switchColors = {
  trackColor: { false: colors.switchTrackOff, true: colors.switchTrackOn },
  thumbColor: colors.switchThumb,
  ios_backgroundColor: colors.switchTrackOff
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32
} as const

export const radii = {
  row: 8,
  card: 16,
  button: 8,
  input: 8,
  camera: 8,
  // Large containers (the composer) — soft enough to read as a rounded card
  // rather than a boxed-in field.
  surface: 22,
  // Floating sheets. Concentric: the phone's display corner less the sheet's inset from the edge.
  sheet: 24,
  // Inset-grouped cards (settings, host list, home): soft, but not iOS 26's 26pt.
  group: 18
} as const

// Glass geometry. The toolbar is one capsule; controls inside it are concentric capsules, inset evenly.
export const glass = {
  barHeight: 44,
  barInset: 4,
  // From the screen edges, so the bar floats rather than docks.
  barMargin: 8,
  sheetMargin: 8
} as const

// boxShadow strings: one wide, faint, warm lift for floating glass. Android draws boxShadow on the new
// architecture.
export const depth = {
  // A small control lifted off its track (a chosen segment or tab).
  low: `0px 1px 3px ${colors.glassShadow}`,
  float: `0px 3px 14px ${colors.glassShadow}`,
  sheet: `0px -2px 24px ${colors.glassShadow}`
} as const

// An SF-like ladder on the system sans: large title, title, headline, body, subheadline, footnote, caption.
export const typography = {
  largeTitleSize: 30,
  title2Size: 22,
  headlineSize: 16,
  rowSize: 16,
  subheadSize: 14,
  footnoteSize: 13,
  captionSize: 12,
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
