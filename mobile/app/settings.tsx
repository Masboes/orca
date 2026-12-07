import { useCallback, useRef, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
  ActivityIndicator,
  ScrollView,
  Switch
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useFocusEffect, useRouter } from 'expo-router'
import {
  Maximize2,
  ChevronRight,
  Info,
  Bell,
  Wrench,
  Shield,
  LifeBuoy,
  Mic,
  Globe,
  MessageSquare,
  Terminal as TerminalIcon,
  KeyRound,
  Smartphone,
  Sun
} from 'lucide-react-native'
import { colors, radii, spacing, typography, switchColors } from '../src/theme/mobile-theme'
import { GROUPED_ROW_ICON, insetGroupedStyles } from '../src/theme/inset-grouped-styles'
import { LargeTitleHeader } from '../src/components/LargeTitleHeader'
import { setFullscreenMode, useFullscreenMode } from '../src/layout/fullscreen-mode'
import {
  setAwakeWhileAgentWorks,
  setHideGestureLine,
  useAwakeWhileAgentWorks,
  useHideGestureLine
} from '../src/layout/screen-preferences'
import {
  loadPendingHostCredentialCleanup,
  subscribePendingHostCredentialCleanup
} from '../src/transport/host-credential-cleanup'
import { retryPendingHostCredentialCleanup } from '../src/transport/host-store'

export default function SettingsScreen() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const fullscreen = useFullscreenMode()
  const hideGestureLine = useHideGestureLine()
  const awakeWhileAgentWorks = useAwakeWhileAgentWorks()
  const [pendingCredentialIds, setPendingCredentialIds] = useState<string[]>([])
  const [credentialStorageUnreadable, setCredentialStorageUnreadable] = useState(false)
  const [retryingCredentialCleanup, setRetryingCredentialCleanup] = useState(false)
  const [credentialRetryFailed, setCredentialRetryFailed] = useState(false)
  const credentialRefreshGenerationRef = useRef(0)

  useFocusEffect(
    useCallback(() => {
      let active = true
      setCredentialRetryFailed(false)
      const refresh = () => {
        const generation = ++credentialRefreshGenerationRef.current
        void loadPendingHostCredentialCleanup().then((state) => {
          if (active && generation === credentialRefreshGenerationRef.current) {
            setPendingCredentialIds(state.ids)
            setCredentialStorageUnreadable(state.storageUnreadable)
            // Why: neutral copy once the queue is confirmed empty so a later
            // pending set does not inherit a previous Retry failure message.
            if (state.ids.length === 0 && !state.storageUnreadable) {
              setCredentialRetryFailed(false)
            }
          }
        })
      }
      const unsubscribe = subscribePendingHostCredentialCleanup(refresh)
      refresh()
      return () => {
        active = false
        credentialRefreshGenerationRef.current += 1
        unsubscribe()
      }
    }, [])
  )

  const retryCredentialCleanup = useCallback(async () => {
    if (retryingCredentialCleanup) {
      return
    }
    setCredentialRetryFailed(false)
    setRetryingCredentialCleanup(true)
    try {
      const result = await retryPendingHostCredentialCleanup()
      setPendingCredentialIds(result.remainingIds)
      setCredentialStorageUnreadable(result.storageUnreadable)
      setCredentialRetryFailed(result.remainingIds.length > 0 || result.storageUnreadable)
    } catch {
      setCredentialRetryFailed(true)
    } finally {
      setRetryingCredentialCleanup(false)
    }
  }, [retryingCredentialCleanup])

  const pendingCredentialCount = pendingCredentialIds.length
  // Why: show the cleanup card whenever cleanup is pending OR the durable queue
  // is unreadable — an unreadable queue can hide an orphaned token, so keep a
  // retry affordance rather than a silently-empty (hidden) section.
  const showCredentialCleanup = pendingCredentialCount > 0 || credentialStorageUnreadable

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <LargeTitleHeader title="Settings" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={[
          insetGroupedStyles.readable,
          { paddingBottom: insets.bottom + spacing.lg }
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.row}>
            <Maximize2 size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Full screen</Text>
            <Switch
              value={fullscreen}
              onValueChange={setFullscreenMode}
              accessibilityLabel="Full screen: hide the status bar and gesture line"
              {...switchColors}
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.row}>
            <Smartphone size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Hide gesture line</Text>
            <Switch
              value={fullscreen || hideGestureLine}
              disabled={fullscreen}
              onValueChange={(v) => void setHideGestureLine(v).catch(() => {})}
              accessibilityLabel="Hide the gesture line and keep the status bar"
              {...switchColors}
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.row}>
            <Sun size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Screen on while an agent works</Text>
            <Switch
              value={awakeWhileAgentWorks}
              onValueChange={(v) => void setAwakeWhileAgentWorks(v).catch(() => {})}
              accessibilityLabel="Keep the screen on while an agent in the open orca works"
              {...switchColors}
            />
          </View>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/terminal-settings')}
          >
            <TerminalIcon size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Terminal</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/native-chat-settings')}
          >
            <MessageSquare size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Chat UI</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/browser-settings')}
          >
            <Globe size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Browser</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/voice-settings')}
          >
            <Mic size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Voice</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/notifications')}
          >
            <Bell size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Notifications</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/troubleshoot')}
          >
            <Wrench size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Troubleshooting</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => router.push('/about')}
          >
            <Info size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>About</Text>
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
        </View>

        {showCredentialCleanup ? (
          <View style={[styles.section, styles.sectionSpacer]}>
            <View style={styles.credentialCleanupRow}>
              <KeyRound size={GROUPED_ROW_ICON} color={colors.statusAmber} strokeWidth={1.8} />
              <View style={styles.credentialCleanupCopy}>
                <Text style={styles.credentialCleanupTitle}>Pairing credential cleanup</Text>
                <Text accessibilityLiveRegion="polite" style={styles.rowHint}>
                  {credentialRetryFailed
                    ? "Cleanup still couldn't be confirmed. Try again later."
                    : pendingCredentialCount > 0
                      ? `Couldn't confirm cleanup for ${pendingCredentialCount} credential${pendingCredentialCount === 1 ? '' : 's'} on this device.`
                      : "Couldn't check cleanup status on this device. Retry to be safe."}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Retry clearing pairing credentials"
                accessibilityState={{
                  busy: retryingCredentialCleanup,
                  disabled: retryingCredentialCleanup
                }}
                disabled={retryingCredentialCleanup}
                hitSlop={8}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && !retryingCredentialCleanup && styles.rowPressed
                ]}
                onPress={() => void retryCredentialCleanup()}
              >
                {retryingCredentialCleanup ? (
                  <ActivityIndicator size="small" color={colors.textSecondary} />
                ) : (
                  <Text style={styles.retryButtonText}>Retry</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={[styles.section, styles.sectionSpacer]}>
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => void Linking.openURL('https://www.onorca.dev/privacy')}
          >
            <Shield size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Privacy Policy</Text>
          </Pressable>
          <View style={styles.separator} />
          <Pressable
            style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            onPress={() => void Linking.openURL('https://github.com/stablyai/orca/issues')}
          >
            <LifeBuoy size={GROUPED_ROW_ICON} color={colors.textSecondary} strokeWidth={1.8} />
            <Text style={styles.rowLabel}>Support</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.groupedBg,
    paddingHorizontal: spacing.lg
  },
  section: {
    ...insetGroupedStyles.card
  },
  sectionSpacer: {
    marginTop: spacing.xl
  },
  row: {
    ...insetGroupedStyles.row
  },
  rowPressed: {
    ...insetGroupedStyles.rowPressed
  },
  rowLabel: {
    flex: 1,
    fontSize: typography.rowSize,
    color: colors.textPrimary
  },
  credentialCleanupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md + 2
  },
  credentialCleanupCopy: {
    flex: 1,
    gap: spacing.xs
  },
  credentialCleanupTitle: {
    fontSize: typography.bodySize,
    fontWeight: '500',
    color: colors.textPrimary
  },
  rowHint: {
    ...insetGroupedStyles.rowHint
  },
  retryButton: {
    width: 72,
    height: 32,
    borderRadius: radii.button,
    backgroundColor: colors.bgRaised,
    alignItems: 'center',
    justifyContent: 'center'
  },
  retryButtonText: {
    fontSize: typography.metaSize,
    fontWeight: '600',
    color: colors.textPrimary
  },
  separator: {
    ...insetGroupedStyles.separatorAfterIcon
  }
})
