import { StyleSheet, Text, View } from 'react-native'
import type { HomeStatsSummary } from '../stats/home-stats-total'
import { colors, spacing } from '../theme/mobile-theme'
import { editorialText } from '../theme/editorial-type'

function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(ms / 60_000)
  const totalHours = Math.floor(totalMinutes / 60)
  const days = Math.floor(totalHours / 24)
  const hours = totalHours % 24
  if (days > 0) {
    return `${days}d ${hours}h`
  }
  const minutes = totalMinutes % 60
  return totalHours > 0 ? `${totalHours}h ${minutes}m` : `${totalMinutes}m`
}

export function MobileHomeListHeader({ stats }: { stats: HomeStatsSummary | null }) {
  return (
    <View>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Welcome back, Mathijs</Text>
      </View>
      {stats ? (
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalAgentsSpawned.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Agents spawned</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{formatDuration(stats.totalAgentTimeMs)}</Text>
            <Text style={styles.statLabel}>Agent time</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{stats.totalPRsCreated.toLocaleString()}</Text>
            <Text style={styles.statLabel}>PRs created</Text>
          </View>
        </View>
      ) : null}
      <Text style={styles.sectionHeading}>Desktops</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { paddingTop: spacing.sm, paddingBottom: spacing.xl, paddingHorizontal: spacing.xs },
  heroTitle: editorialText.display,
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: spacing.lg },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceTranslucent,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: spacing.md
  },
  statValue: { ...editorialText.sectionTitle, marginBottom: 0, paddingHorizontal: 0 },
  statLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '500', marginTop: 2 },
  sectionHeading: editorialText.sectionTitle
})
