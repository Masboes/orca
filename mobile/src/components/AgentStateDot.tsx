import { useEffect, useRef } from 'react'
import { Activity } from 'lucide-react-native'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import { colors } from '../theme/mobile-theme'
import type { AgentDotState } from '../worktree/agent-row-display'

// Per-agent state indicator, 1:1 in meaning with desktop AgentStateDot
// (src/renderer/src/components/AgentStateDot.tsx): amber spinner for 'working',
// green for 'done', red for blocked/waiting/interrupted (attention), neutral
// for idle. Hues come from the theme's status tokens so they sit on the paper.
// Distinct from the worktree-level AgentSpinner, which collapses the agent
// vocabulary into the 5-state rollup the sidebar dot uses.
const DOT_COLORS: Record<Exclude<AgentDotState, 'working' | 'monitoring'>, string> = {
  done: colors.statusGreen,
  blocked: colors.statusRed,
  waiting: colors.statusRed,
  interrupted: colors.statusRed,
  idle: 'rgba(115,115,115,0.4)'
}
const WORKING_COLOR = colors.statusAmber

export function AgentStateDot({ state }: { state: AgentDotState }) {
  const spinValue = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (state === 'working') {
      const animation = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true
        })
      )
      animation.start()
      return () => animation.stop()
    }
    spinValue.setValue(0)
    return undefined
  }, [state, spinValue])

  if (state === 'working') {
    const rotate = spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })
    return (
      <View style={styles.wrapper}>
        <Animated.View style={[styles.spinner, { transform: [{ rotate }] }]} />
      </View>
    )
  }

  if (state === 'monitoring') {
    return (
      <View style={styles.wrapper} accessibilityLabel="Monitoring background tasks">
        <Activity size={10} color={WORKING_COLOR} />
      </View>
    )
  }

  return (
    <View style={styles.wrapper}>
      <View style={[styles.dot, { backgroundColor: DOT_COLORS[state] }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  spinner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: WORKING_COLOR,
    borderTopColor: 'transparent'
  }
})
