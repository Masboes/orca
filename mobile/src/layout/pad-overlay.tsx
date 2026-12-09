import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode
} from 'react'
import { StyleSheet, View } from 'react-native'
import { useFocusEffect } from 'expo-router'

// A layer over the whole host layout, so the floating pad can sit over the sidebar. Android ignores taps on
// a view drawn outside its parent, so the pad cannot simply overflow the detail pane.
let shown: { owner: symbol; node: ReactNode } | null = null
const listeners = new Set<() => void>()

function publish(next: typeof shown): void {
  shown = next
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Renders the pad layer; only this component re-renders when the pad changes. */
export function PadOverlayHost() {
  const node = useSyncExternalStore(subscribe, () => shown?.node ?? null)
  return (
    <View style={styles.layer} pointerEvents="box-none">
      {node}
    </View>
  )
}

/** Shows children in the layer while active, else in place. Switching remounts them. */
export function PadOverlayPortal({ active, children }: { active: boolean; children: ReactNode }) {
  const owner = useRef(Symbol('pad-overlay')).current
  useLayoutEffect(() => {
    if (active) {
      publish({ owner, node: children })
    }
  })
  useLayoutEffect(() => {
    if (!active) {
      return
    }
    return () => {
      if (shown?.owner === owner) {
        publish(null)
      }
    }
  }, [active, owner])
  return active ? null : <>{children}</>
}

/** Whether the calling screen is focused: a screen under another in the stack must not own the layer. */
export function useScreenFocused(): boolean {
  const [focused, setFocused] = useState(true)
  useFocusEffect(
    useCallback(() => {
      setFocused(true)
      return () => setFocused(false)
    }, [])
  )
  return focused
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFillObject, zIndex: 25, elevation: 25 }
})
