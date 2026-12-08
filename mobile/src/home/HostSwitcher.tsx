import { useRouter } from 'expo-router'
import { ChevronDown, House, Monitor, Settings } from 'lucide-react-native'
import { useState, type ReactNode } from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { ActionSheetModal, type ActionSheetAction } from '../components/ActionSheetModal'
import { triggerSelection } from '../platform/haptics'
import { colors, spacing } from '../theme/mobile-theme'
import { sortHostsByName } from '../transport/host-catalog-selection'
import { loadHosts } from '../transport/host-store'
import type { HostProfile } from '../transport/types'
import { useHostPicture } from './host-pictures'

/** A host's picture, or the monitor icon when it has none (or it no longer loads). */
export function HostPictureBadge({ hostId, size }: { hostId: string; size: number }) {
  const picture = useHostPicture(hostId)
  const [failed, setFailed] = useState<string | null>(null)
  const box = { width: size, height: size, borderRadius: Math.round(size * 0.28) }
  return (
    <View style={[styles.badge, box]}>
      {picture && failed !== picture ? (
        <Image source={{ uri: picture }} style={box} onError={() => setFailed(picture)} />
      ) : (
        <Monitor size={Math.round(size * 0.55)} color={colors.textSecondary} />
      )}
    </View>
  )
}

/**
 * The host screen's title: picture, status and name. A tap lists every server (fixed order, by name) to switch
 * to, plus All servers (the home page) and Settings.
 */
export function HostSwitcherButton({
  hostId,
  hostName,
  statusDot
}: {
  hostId: string
  hostName: string
  statusDot: ReactNode
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [hosts, setHosts] = useState<HostProfile[]>([])

  const show = () => {
    triggerSelection()
    // Open at once; the list fills when the stored servers are read.
    setOpen(true)
    void loadHosts()
      .then((profiles) => setHosts(sortHostsByName(profiles)))
      .catch(() => setHosts([]))
  }

  const actions: ActionSheetAction[] = [
    ...hosts.map((host) => ({
      label: host.name,
      hint: host.id === hostId ? 'Open now' : undefined,
      renderIcon: () => <HostPictureBadge hostId={host.id} size={28} />,
      onPress: () => {
        if (host.id !== hostId) {
          // Home stays the one page below a server, so Back from any server still reaches it.
          router.dismissTo('/')
          router.push(`/h/${host.id}`)
        }
      }
    })),
    {
      label: 'All servers',
      hint: 'The home page',
      icon: House,
      onPress: () => router.dismissTo('/')
    },
    { label: 'Settings', icon: Settings, onPress: () => router.push('/settings') }
  ]

  return (
    <>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        onPress={show}
        accessibilityRole="button"
        accessibilityLabel={`${hostName || 'Host'}: switch server`}
        hitSlop={6}
      >
        <HostPictureBadge hostId={hostId} size={30} />
        {statusDot}
        <Text style={styles.name} numberOfLines={1}>
          {hostName || 'Host'}
        </Text>
        <ChevronDown size={16} color={colors.textSecondary} />
      </Pressable>
      <ActionSheetModal
        visible={open}
        title="Servers"
        actions={actions}
        onClose={() => setOpen(false)}
      />
    </>
  )
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.bgRaised
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 0,
    minHeight: 40,
    marginRight: spacing.md,
    marginLeft: -spacing.xs,
    paddingHorizontal: spacing.xs,
    borderRadius: 10
  },
  pressed: { backgroundColor: colors.bgRaised },
  name: { flexShrink: 1, fontSize: 15, fontWeight: '600', color: colors.textPrimary }
})
