import { useCallback } from 'react'
import { useFocusEffect } from 'expo-router'
import type { Worktree } from '../worktree/workspace-list-sections'
import { FLOATING_WORKSPACE_WORKTREE_ID } from '../session/floating-workspace'
import { consumeSessionRestore, pendingSessionRestore } from '../worktree/last-session-by-host'

/** After a server switch or the launch auto-open, reopens the workspace this server had open last. */
export function useRestoreLastSession(args: {
  active: boolean
  hostId: string | undefined
  worktrees: readonly Worktree[]
  open: (item: Worktree) => void
  openFloating: () => void
}): void {
  const { active, hostId, worktrees, open, openFloating } = args
  // Focus only: a hidden copy of this server's page must not take the request. Runs again as rows arrive,
  // so a cached or partial list does not use up the request.
  useFocusEffect(
    useCallback(() => {
      const worktreeId = active && hostId ? pendingSessionRestore(hostId) : null
      if (!hostId || !worktreeId) {
        return
      }
      if (worktreeId === FLOATING_WORKSPACE_WORKTREE_ID) {
        consumeSessionRestore(hostId)
        openFloating()
        return
      }
      const item = worktrees.find((w) => w.worktreeId === worktreeId)
      if (item) {
        consumeSessionRestore(hostId)
        open(item)
      }
    }, [active, hostId, worktrees, open, openFloating])
  )
}
