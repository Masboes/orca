import { useCallback } from 'react'
import { useFocusEffect } from 'expo-router'
import type { Worktree } from '../worktree/workspace-list-sections'
import { hasSessionRestore, takeSessionRestore } from '../worktree/last-session-by-host'

/** After a server switch or the launch auto-open, reopens the workspace this server had open last. */
export function useRestoreLastSession(args: {
  hostId: string | undefined
  worktrees: readonly Worktree[]
  worktreesLoaded: boolean
  open: (item: Worktree) => void
}): void {
  const { hostId, worktrees, worktreesLoaded, open } = args
  // Focus only: a hidden copy of this server's page must not take the request.
  useFocusEffect(
    useCallback(() => {
      if (!hostId || !worktreesLoaded || !hasSessionRestore(hostId)) {
        return
      }
      // The request is consumed here, so a list refresh mid-read must not cancel the open.
      void takeSessionRestore(hostId).then((worktreeId) => {
        // A removed workspace leaves the server's own page.
        const item = worktreeId ? worktrees.find((w) => w.worktreeId === worktreeId) : undefined
        if (item) {
          open(item)
        }
      })
    }, [hostId, worktrees, worktreesLoaded, open])
  )
}
