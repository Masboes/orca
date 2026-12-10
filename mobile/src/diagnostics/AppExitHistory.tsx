import { useMemo, useState } from 'react'
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { lastCrash, recentExits, type AppExit } from '../../modules/app-exit-reasons'
import { colors, spacing, typography } from '../theme/mobile-theme'

function formatExit(exit: AppExit): string {
  const when = new Date(exit.timestamp).toLocaleString()
  return `${when} · ${exit.reason}${exit.description ? ` · ${exit.description}` : ''}`
}

/** Why the app stopped the last few times, as Android recorded it, plus the last crash stack. */
export function AppExitHistory() {
  const exits = useMemo(() => recentExits(), [])
  const crash = useMemo(() => lastCrash(), [])
  const [copied, setCopied] = useState(false)
  if (exits.length === 0 && !crash) {
    return null
  }
  const report = [...exits.map(formatExit), crash ? `\nLast crash:\n${crash}` : ''].join('\n')
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Recent app exits</Text>
        <Pressable
          onPress={() => {
            void Clipboard.setStringAsync(report).then(() => setCopied(true))
          }}
          hitSlop={8}
        >
          <Text style={styles.copy}>{copied ? 'Copied' : 'Copy'}</Text>
        </Pressable>
      </View>
      <ScrollView style={styles.list}>
        {exits.map((exit) => (
          <Text key={`${exit.timestamp}-${exit.reason}`} style={styles.line}>
            {formatExit(exit)}
          </Text>
        ))}
        {crash ? (
          <Text style={styles.stack}>{crash.split('\n').slice(0, 14).join('\n')}</Text>
        ) : null}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    marginTop: spacing.lg
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm
  },
  title: {
    fontSize: typography.metaSize,
    fontWeight: '600',
    color: colors.textSecondary
  },
  copy: {
    fontSize: typography.metaSize,
    color: colors.textSecondary
  },
  list: {
    flex: 1
  },
  line: {
    fontSize: typography.metaSize,
    color: colors.textMuted,
    marginBottom: spacing.xs
  },
  stack: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: colors.textMuted,
    marginTop: spacing.sm
  }
})
