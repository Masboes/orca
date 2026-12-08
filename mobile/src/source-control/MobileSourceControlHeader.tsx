import { ExternalLink, RefreshCw } from 'lucide-react-native'
import { CompactNavBar } from '../components/CompactNavBar'
import { GlassCircleButton } from '../theme/glass-circle-button'
import { colors } from '../theme/mobile-theme'

type Props = {
  embedded: boolean
  worktreeLabel: string
  ioBusy: boolean
  onBack: () => void
  onRefresh: () => void
  // When set (PR segment ready with a host URL), show open-on-web flush-right of
  // the title so the control stays visible while the PR body scrolls.
  onOpenPrWeb?: () => void
  prNumber?: number | null
}

export function MobileSourceControlHeader({
  embedded,
  worktreeLabel,
  ioBusy,
  onBack,
  onRefresh,
  onOpenPrWeb,
  prNumber = null
}: Props) {
  return (
    <CompactNavBar
      title="Source control"
      subtitle={worktreeLabel}
      onBack={onBack}
      close={embedded}
      backLabel={embedded ? 'Close source control' : 'Back to session'}
      trailing={
        <>
          {onOpenPrWeb ? (
            <GlassCircleButton
              onPress={onOpenPrWeb}
              accessibilityRole="link"
              accessibilityLabel={
                prNumber != null
                  ? `Open pull request #${prNumber} on the web`
                  : 'Open pull request on the web'
              }
            >
              <ExternalLink size={18} color={colors.textPrimary} strokeWidth={1.9} />
            </GlassCircleButton>
          ) : null}
          <GlassCircleButton
            onPress={onRefresh}
            disabled={ioBusy}
            accessibilityLabel="Refresh source control"
          >
            <RefreshCw size={18} color={colors.textPrimary} strokeWidth={1.9} />
          </GlassCircleButton>
        </>
      }
    />
  )
}
