let foreground = false

// Why: no react-native import, so the transport classes still run bare under vitest; the app root sets it.
export function setAppForeground(value: boolean): void {
  foreground = value
}

export function isAppForeground(): boolean {
  return foreground
}
