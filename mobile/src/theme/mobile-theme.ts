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
  // The dictation pad's recording state: ring, icon and timer dot.
  recordingAccent: '#ef4444',
  // Opaque on purpose: the mic sits over the terminal, so a see-through wash lets text show through.
  recordingTint: '#381e1e',
  // Dims the page under a sheet.
  scrim: 'rgba(0,0,0,0.5)',
  // A switch's track while off: ≥3:1 against the thumb and the page (WCAG non-text).
  controlTrackOff: '#7a7a7a',
  // Agent state dots, exactly the desktop sidebar's yellow / emerald / red.
  agentWorking: '#eab308',
  agentDone: '#10b981',
  agentAttention: '#ef4444',
  // "Info" in status cues (renamed files, open issues): kept apart from the accent so it never reads as red.
  statusBlue: '#3b82f6',
  // The focused worktree's left bar.
  focusMark: '#a1a1a1',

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
//
// Editorial paper look: ivory page, parchment panels, oat for pressed/raised,
// warm slate ink instead of black, and one clay accent kept for links,
// selection and the recording state. Status hues are earth tones, not traffic lights.
export const lightColors: ThemeColors = {
  bgBase: '#faf9f5',
  bgPanel: '#f4f2ec',
  bgRaised: '#ebe8df',
  borderSubtle: '#e2ded3',
  editorSurface: '#fdfcf9',

  surfaceTranslucent: 'rgba(31,30,27,0.035)',
  bubbleUser: '#efece4',
  // Fresh paper: cards and beads sit one step lighter than the page.
  surfaceElevated: '#fffefb',
  bgBaseFade: 'rgba(250,249,245,0)',

  textPrimary: '#1f1e1b',
  textSecondary: '#4d4a44',
  textMuted: '#66625a',

  // Primary actions are warm slate ink, not a color.
  surfaceBright: '#1f1e1b',

  // Clay, despite the token name: the one accent in the light theme.
  accentBlue: '#ad5434',
  onAccent: '#ffffff',
  recordingAccent: '#c0613d',
  // Clay at about 10% over the parchment mic, pre-mixed so it stays opaque.
  recordingTint: '#f0e3d9',
  // A warm veil rather than a black one: the page stays legible under a sheet.
  scrim: 'rgba(31,30,27,0.3)',
  // ≥3:1 against the thumb and every card, so an off switch has a visible edge.
  controlTrackOff: '#8a8273',
  // Same meaning as desktop (moving / done / needs you), in earth tones that sit on paper.
  agentWorking: '#c08a2e',
  agentDone: '#5e8a4a',
  agentAttention: '#b84a36',
  // A slate blue, so renamed and open read apart from deleted and urgent now that the accent is clay.
  statusBlue: '#46637f',
  focusMark: '#ad5434',

  statusGreen: '#4d7a3e',
  statusAmber: '#a3621a',
  statusRed: '#b4412f',
  mergeGreen: '#4d7a3e',
  onMergeGreen: '#ffffff',
  statusPurple: '#7a5a8c',
  gitDecorationAdded: '#4d7a3e',
  gitDecorationDeleted: '#b4412f',
  diffAddedBg: 'rgba(77, 122, 62, 0.11)',
  diffDeletedBg: 'rgba(180, 65, 47, 0.1)',

  syntaxComment: '#5a6a45',
  syntaxKeyword: '#8a4a6e',
  syntaxString: '#9a4f2f',
  syntaxNumber: '#4d7a5e',
  syntaxType: '#3f6f7a',
  syntaxFunction: '#7a5a1f',
  syntaxVariable: '#3d4f6e',
  syntaxMeta: '#7a5a8c',

  // Matches the page rather than staying dark. In terminal mode the terminal is
  // the whole screen, so a dark pane under a light app reads as a bug, not as
  // the convention it is when the terminal is one pane among several.
  terminalBg: '#faf9f5'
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
  // Lora: agent prose and display titles only. Buttons, rows and tabs stay on
  // the system sans — a serif there reads as costume. Registered in
  // app/_layout.tsx; these names must match the useFonts keys.
  serifFamily: 'Lora_400Regular' as const,
  serifItalicFamily: 'Lora_400Regular_Italic' as const,
  serifSemiBoldFamily: 'Lora_600SemiBold' as const,
  serifBoldFamily: 'Lora_700Bold' as const
} as const
