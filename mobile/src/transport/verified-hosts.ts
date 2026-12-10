// Servers that passed the compatibility check in this app run. Switching back to one must not unmount the
// whole server layout for a fresh status probe: that blank page was the white flash on every server switch.
// A later probe still runs, and a blocked verdict still replaces the UI.
const verifiedHosts = new Set<string>()

export function markHostVerified(hostId: string): void {
  verifiedHosts.add(hostId)
}

export function forgetHostVerified(hostId: string): void {
  verifiedHosts.delete(hostId)
}

export function isHostVerified(hostId: string | null): boolean {
  return hostId !== null && verifiedHosts.has(hostId)
}

export function clearVerifiedHosts(): void {
  verifiedHosts.clear()
}
