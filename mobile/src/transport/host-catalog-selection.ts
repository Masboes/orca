import type { HostCatalogEntry, HostProfile } from './types'

export function selectConnectableHostProfiles(catalog: readonly HostCatalogEntry[]): HostProfile[] {
  return catalog.flatMap((entry) =>
    entry.credentialStatus === 'ready' && entry.profile ? [entry.profile] : []
  )
}

/** A fixed order for lists people pick from: by name, so the same host is always in the same place. */
export function sortHostsByName<T extends { name: string; id: string }>(hosts: readonly T[]): T[] {
  return [...hosts].sort(
    (left, right) =>
      left.name.localeCompare(right.name, undefined, { sensitivity: 'base' }) ||
      left.id.localeCompare(right.id)
  )
}

export function sortHostsByLastConnected<T extends { lastConnected: number }>(
  hosts: readonly T[]
): T[] {
  return [...hosts].sort((left, right) => right.lastConnected - left.lastConnected)
}
