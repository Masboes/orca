import { useRef } from 'react'
import { ChevronUp } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { File, FileText, Globe, Plus, Zap } from 'lucide-react-native'
import { BottomDrawer } from '../components/BottomDrawer'
import { ActionSheetContent, type ActionSheetAction } from '../components/ActionSheetModal'
import { MobileAgentIcon } from '../components/MobileAgentIcon'
import { triggerMediumImpact } from '../platform/haptics'
import { colors, spacing, typography } from '../theme/mobile-theme'
import { editorialText } from '../theme/editorial-type'
import { paperBead } from '../theme/paper-surface'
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
              hitSlop={TAB_HIT_SLOP}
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
          hitSlop={TAB_HIT_SLOP}
          disabled={!props.canCreate}
          onPress={after(props.onNewTab)}
          accessibilityLabel="New tab"
        >
          <Plus size={14} color={colors.textSecondary} strokeWidth={2.2} />
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.tab,
            pressed && styles.tabPressed,
            !props.canCreate && styles.disabled
          ]}
          hitSlop={TAB_HIT_SLOP}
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
      style={({ pressed }) => [styles.chip, pressed && styles.tabPressed]}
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
      <ChevronUp size={12} color={colors.textMuted} strokeWidth={2.4} />
    </Pressable>
  )
}

// 34 dp pills reach a 44 dp target; 3 dp sideways stays inside the 6 dp gap.
const TAB_HIT_SLOP = { top: 5, bottom: 5, left: 3, right: 3 }

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
    minWidth: 56,
    maxWidth: 140,
    minHeight: 30,
    paddingHorizontal: 10,
    ...paperBead
  },
  chipTitle: { flexShrink: 1, fontSize: 12, fontWeight: '600', color: colors.textPrimary },
  chipMeta: { fontSize: 11, color: colors.textSecondary },
  // The header gives the tab row 5 dp, so the pills' hit slop lands inside the row (Android clips to it).
  header: { paddingHorizontal: spacing.xs, paddingBottom: spacing.md - TAB_HIT_SLOP.top },
  title: editorialText.barTitle,
  summary: { fontSize: typography.metaSize, color: colors.textSecondary, marginTop: 2 },
  retry: { color: colors.statusAmber },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: spacing.xs,
    paddingTop: TAB_HIT_SLOP.top,
    paddingBottom: spacing.md
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 200,
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceElevated
  },
  tabActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  tabPressed: { opacity: 0.7 },
  tabText: { fontSize: 13, color: colors.textSecondary },
  tabTextActive: { color: colors.bgBase, fontWeight: '600' },
  disabled: { opacity: 0.4 }
})
