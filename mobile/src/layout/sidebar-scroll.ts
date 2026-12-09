import { useSyncExternalStore } from 'react'

// True while the docked sidebar scrolls, so a pad floating over it fades out of the way like over the terminal.
let scrolling = false
let idleTimer: ReturnType<typeof setTimeout> | null = null
const listeners = new Set<() => void>()

function publish(next: boolean): void {
  if (scrolling === next) {
    return
  }
  scrolling = next
  for (const listener of listeners) {
    listener()
  }
}

/** Called from the sidebar list's scroll events; settles 400 ms after the last one. */
export function reportSidebarScroll(): void {
  publish(true)
  if (idleTimer) {
    clearTimeout(idleTimer)
  }
  idleTimer = setTimeout(() => {
    idleTimer = null
    publish(false)
  }, 400)
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSidebarScrolling(): boolean {
  return useSyncExternalStore(subscribe, () => scrolling)
}
