import { createContext, useContext, type ReactNode, type RefObject } from 'react'
import { StyleSheet, View } from 'react-native'
import { BlurTargetView } from 'expo-blur'

// The docked right-hand sidebar as Android's blur source, so glass pad keys over it frost it. Only the
// sidebar: a terminal WebView inside a blur target crashed natively before.
export const SidebarBlurTargetContext = createContext<RefObject<View | null> | null>(null)

export function useSidebarBlurTarget(): RefObject<View | null> | null {
  return useContext(SidebarBlurTargetContext)
}

/** The sidebar's content; a blur target only while enabled (switching remounts the content once). */
export function SidebarBlurTargetView(props: {
  enabled: boolean
  targetRef: RefObject<View | null>
  children: ReactNode
}) {
  return props.enabled ? (
    <BlurTargetView ref={props.targetRef} style={styles.fill}>
      {props.children}
    </BlurTargetView>
  ) : (
    <View style={styles.fill}>{props.children}</View>
  )
}

const styles = StyleSheet.create({ fill: { flex: 1 } })
