import { useRef } from 'react'
import { ChevronUp } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { File, FileText, Globe, Plus, Zap } from 'lucide-react-native'
import { BottomDrawer } from '../components/BottomDrawer'
import { ActionSheetContent, type ActionSheetAction } from '../components/ActionSheetModal'
import { MobileAgentIcon } from '../components/MobileAgentIcon'
import { triggerMediumImpact } from '../platform/haptics'
import { colors, spacing } from '../theme/mobile-theme'
import { shape, typeScale } from '../theme/material-expressive-tokens'
import {
  getMobileSessionTabTitle,
  resolveMobileTerminalTabAgentId
} from './mobile-terminal-tab-agent'
import type { MobileSessionTab } from './mobile-session-route-types'

type Props = {
  visible: boolean
  title: string
  summary: string
  /** Set while the connection needs a retry: the summary line becomes a retry button. */
  onRetry: (() => void) | null
  tabs: readonly MobileSessionTab[]
  activeTabId: string | null
  canCreate: boolean
  onSelectTab: (tab: MobileSessionTab) => void
  onTabActions: (tab: MobileSessionTab) => void
  onNewTab: () => void
  onQuickCommands: () => void
  actions: ActionSheetAction[]
  onClose: () => void
}

export function TabIcon({ tab }: { tab: MobileSessionTab }) {
  if (tab.type === 'browser') {
    return <Globe size={13} color={colors.textSecondary} strokeWidth={2.1} />
  }
  if (tab.type === 'markdown') {
    return <FileText size={13} color={colors.textSecondary} strokeWidth={2.1} />
  }
  if (tab.type === 'file') {
    return <File size={13} color={colors.textSecondary} strokeWidth={2.1} />
  }
  const agentId = resolveMobileTerminalTabAgentId(tab)
  return agentId ? <MobileAgentIcon agentId={agentId} size={13} /> : null
}

/**
 * Everything the session's top bar used to hold, opened from the name chip in the bottom row: the tabs,
 * new tab and quick commands, the panels, more actions, and the way back. Follow-up screens and sheets open
 * after this one has closed, so two drawers never stack.
 */
export function MobileSessionSheet(props: Props) {
  const pendingRef = useRef<(() => void) | null>(null)
  const after = (action: () => void) => () => {
    pendingRef.current = action
    props.onClose()
  }
  const actions = props.actions.map((action) => ({
    ...action,
    skipAutoClose: true,
    onPress: after(action.onPress)
  }))

  return (
    <BottomDrawer
      visible={props.visible}
      onClose={props.onClose}
      onAfterClose={() => {
        const pending = pendingRef.current
        pendingRef.current = null
        pending?.()
      }}
      dragContentToDismiss
    >
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {props.title}
        </Text>
        {props.onRetry ? (
          <Pressable onPress={props.onRetry} accessibilityRole="button" hitSlop={6}>
            <Text style={[styles.summary, styles.retry]}>{props.summary}</Text>
          </Pressable>
        ) : (
          <Text style={styles.summary}>{props.summary}</Text>
        )}
      </View>

      <View style={styles.tabs}>
        {props.tabs.map((tab) => {
          const active = tab.id === props.activeTabId
          return (
            <Pressable
              key={tab.id}
              style={({ pressed }) => [
                styles.tab,
                active && styles.tabActive,
                pressed && styles.tabPressed
              ]}
              onPress={after(() => props.onSelectTab(tab))}
              onLongPress={() => {
                triggerMediumImpact()
                after(() => props.onTabActions(tab))()
              }}
              delayLongPress={400}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
            >
              <TabIcon tab={tab} />
              <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                {getMobileSessionTabTitle(tab)}
              </Text>
            </Pressable>
          )
        })}
        <Pressable
          style={({ pressed }) => [
            styles.tab,
            pressed && styles.tabPressed,
            !props.canCreate && styles.disabled
          ]}
          disabled={!props.canCreate}
          onPress={after(props.onNewTab)}
          accessibilityLabel="New tab"
        >
          <Plus size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.tab,
            pressed && styles.tabPressed,
            !props.canCreate && styles.disabled
          ]}
          disabled={!props.canCreate}
          onPress={after(props.onQuickCommands)}
          accessibilityLabel="Quick commands"
        >
          <Zap size={18} color={colors.onSurfaceVariant} strokeWidth={2} />
        </Pressable>
      </View>

      <ActionSheetContent actions={actions} />
    </BottomDrawer>
  )
}

/** The session's name and tab count in the bottom row; opens the session sheet. */
export function MobileSessionChip({
  title,
  summary,
  warning,
  activeTab,
  onPress
}: {
  title: string
  summary: string
  warning: boolean
  /** Its symbol (Claude, Codex, terminal, browser…) leads the chip, so the active tab is clear at a glance. */
  activeTab: MobileSessionTab | null
  onPress: () => void
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${summary}. Open tabs and session actions`}
    >
      {activeTab ? <TabIcon tab={activeTab} /> : null}
      <Text style={styles.chipTitle} numberOfLines={1}>
        {title}
      </Text>
      <Text style={[styles.chipMeta, warning && styles.retry]} numberOfLines={1}>
        {summary}
      </Text>
      <ChevronUp size={14} color={colors.onSecondaryContainer} strokeWidth={2.2} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // Leads the floating toolbar as a tonal pill, so the session reads as the
  // toolbar's anchor rather than one more key.
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
    minWidth: 56,
    maxWidth: 140,
    height: 40,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: shape.full,
    backgroundColor: colors.secondaryContainer
  },
  chipTitle: {
    ...typeScale.labelLarge,
    flexShrink: 1,
    fontWeight: '600',
    color: colors.onSecondaryContainer
  },
  chipPressed: { borderRadius: shape.medium, opacity: 0.8 },
  chipMeta: { ...typeScale.labelMedium, color: colors.onSecondaryContainer, opacity: 0.7 },
  header: { paddingHorizontal: spacing.xs, paddingBottom: spacing.lg },
  title: { ...typeScale.titleLarge, color: colors.onSurface },
  summary: { ...typeScale.bodyMedium, color: colors.onSurfaceVariant, marginTop: 2 },
  retry: { color: colors.statusAmber, opacity: 1 },
  // M3 filter chips: outlined when idle, secondaryContainer when selected.
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.lg
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    maxWidth: 200,
    minWidth: 40,
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: shape.small,
    borderWidth: 1,
    borderColor: colors.outlineVariant
  },
  tabActive: { backgroundColor: colors.secondaryContainer, borderColor: colors.secondaryContainer },
  tabPressed: { backgroundColor: colors.pressedLayer },
  tabText: { ...typeScale.labelLarge, color: colors.onSurfaceVariant },
  tabTextActive: { color: colors.onSecondaryContainer, fontWeight: '600' },
  disabled: { opacity: 0.38 }
})
