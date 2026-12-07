import { useRef, useState } from 'react'
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle
} from 'react-native'
import { Monitor } from 'lucide-react-native'
import { colors, radii, spacing, typography } from '../theme/mobile-theme'
import { pickHostPicture, removeHostPicture, useHostPicture } from '../home/host-pictures'

/** Optional picture for a host, shown on its card instead of the monitor icon. Changes apply at once. */
export function HostPictureField({
  hostId,
  labelStyle
}: {
  hostId: string
  labelStyle: StyleProp<TextStyle>
}) {
  const picture = useHostPicture(hostId)
  const [error, setError] = useState<string | null>(null)
  // A second tap while the picker opens would start a second picker and fail.
  const [working, setWorking] = useState(false)
  const workingRef = useRef(false)
  const run = (task: () => Promise<unknown>) => {
    if (workingRef.current) {
      return
    }
    workingRef.current = true
    setError(null)
    setWorking(true)
    void task()
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : 'Could not change the picture.')
      )
      .finally(() => {
        workingRef.current = false
        setWorking(false)
      })
  }

  return (
    <>
      <Text style={labelStyle}>Picture (optional)</Text>
      <View style={styles.row}>
        <View style={styles.preview}>
          {picture ? (
            <Image source={{ uri: picture }} style={styles.image} />
          ) : (
            <Monitor size={22} color={colors.textSecondary} />
          )}
        </View>
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={() => run(() => pickHostPicture(hostId))}
          disabled={working}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>{picture ? 'Change picture' : 'Choose picture'}</Text>
        </Pressable>
        {picture ? (
          <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={() => run(() => removeHostPicture(hostId))}
            disabled={working}
            accessibilityRole="button"
          >
            <Text style={[styles.buttonText, styles.remove]}>Remove</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  preview: {
    width: 46,
    height: 46,
    borderRadius: 13,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgRaised
  },
  image: { width: 46, height: 46 },
  button: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.button,
    backgroundColor: colors.bgPanel,
    borderWidth: 1,
    borderColor: colors.borderSubtle
  },
  pressed: { backgroundColor: colors.bgRaised },
  buttonText: { color: colors.textPrimary, fontSize: typography.bodySize, fontWeight: '500' },
  remove: { color: colors.statusRed },
  error: { color: colors.statusRed, fontSize: typography.metaSize, marginTop: spacing.xs }
})
