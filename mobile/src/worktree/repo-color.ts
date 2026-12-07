// Earth tones (clay, fig, sky, olive, kraft, heather, cactus): still tell repos apart at a glance,
// without a row of neon dots on the paper.
const REPO_COLOR_PALETTE = [
  '#c0714f',
  '#8a6a9a',
  '#5b87b0',
  '#7d8f4e',
  '#b8925f',
  '#a67a8e',
  '#5f9488'
]

export function repoColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return REPO_COLOR_PALETTE[Math.abs(hash) % REPO_COLOR_PALETTE.length]!
}
