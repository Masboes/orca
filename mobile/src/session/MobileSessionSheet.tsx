import { useRef } from 'react'
import { ChevronUp } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { File, FileText, Globe, Plus, Zap } from 'lucide-react-native'
import { BottomDrawer } from '../components/BottomDrawer'
import { ActionSheetContent, type ActionSheetAction } from '../components/ActionSheetModal'
import { MobileAgentIcon } from '../components/MobileAgentIcon'
import { triggerMediumImpact } from '../platform/haptics'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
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
            styles.tabIconOnly,
            pressed && styles.tabPressed,
            !props.canCreate && styles.disabled
          ]}
          disabled={!props.canCreate}
          onPress={after(props.onNewTab)}
          accessibilityLabel="New tab"
        >
          <Plus size={14} color={colors.textSecondary} strokeWidth={2.2} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.tab,
            styles.tabIconOnly,
            pressed && styles.tabPressed,
            !props.canCreate && styles.disabled
          ]}
          disabled={!props.canCreate}
          onPress={after(props.onQuickCommands)}
          accessibilityLabel="Quick commands"
        >
          <Zap size={14} color={colors.textSecondary} strokeWidth={2.2} />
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
      <ChevronUp size={13} color={colors.textMuted} strokeWidth={2.2} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // Sits inside a toolbar glass group, so it has no fill of its own: a press draws a nested capsule.
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    minWidth: 56,
    maxWidth: 148,
    height: 36,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radii.capsule
  },
  chipPressed: { backgroundColor: colors.glassPressed },
  chipTitle: { flexShrink: 1, fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  chipMeta: { fontSize: 12, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  header: { paddingHorizontal: spacing.xs, paddingTop: spacing.xs, paddingBottom: spacing.md },
  title: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
    color: colors.textPrimary
  },
  summary: { fontSize: typography.footnoteSize, color: colors.textMuted, marginTop: 2 },
  retry: { color: colors.statusAmber },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
    paddingBottom: spacing.lg
  },
  // Tabs are a row of nested capsules on the sheet: white like the cards, the active one inked.
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 200,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: radii.capsule,
    backgroundColor: colors.groupedCard,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassRim
  },
  tabIconOnly: { width: 36, paddingHorizontal: 0, justifyContent: 'center' },
  tabActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  tabPressed: { opacity: 0.7 },
  tabText: { fontSize: 14, color: colors.textSecondary },
  tabTextActive: { color: colors.bgBase, fontWeight: '600' },
  disabled: { opacity: 0.4 }
})
