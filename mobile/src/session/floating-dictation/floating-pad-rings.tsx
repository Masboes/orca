import { Pressable } from 'react-native'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CornerDownLeft,
  Delete,
  Hand,
  Mic,
  Move,
  X,
  type LucideIcon
} from 'lucide-react-native'
import { colors } from '../../theme/mobile-theme'
import { triggerMediumImpact, triggerSelection } from '../../platform/haptics'
import { TERMINAL_ACCESSORY_KEY_DEFINITIONS } from '../../terminal/terminal-key-definitions'
import {
  createTerminalLiveAccessoryInput,
  type TerminalLiveAccessoryInput
} from '../../terminal/terminal-live-accessory-input'
import { padStyles as styles } from './floating-dictation-pad-styles'

export const keyInput = (id: string): TerminalLiveAccessoryInput =>
  createTerminalLiveAccessoryInput(TERMINAL_ACCESSORY_KEY_DEFINITIONS.find((key) => key.id === id)!)

type KeyActions = {
  readonly sendKey: (input: TerminalLiveAccessoryInput) => void
  readonly startRepeat: (input: TerminalLiveAccessoryInput) => void
  readonly stopRepeat: () => void
}

/** A key that repeats while held, like the key row; TalkBack activation sends it once. */
function RepeatKey({
  keyId,
  position,
  Icon,
  label,
  actions
}: {
  keyId: string
  position: object
  Icon: LucideIcon
  label: string
  actions: KeyActions
}) {
  return (
    <Pressable
      style={[styles.satellite, position]}
      onPressIn={() => {
        triggerSelection()
        actions.startRepeat(keyInput(keyId))
      }}
      onPressOut={actions.stopRepeat}
      accessibilityRole="button"
      accessibilityLabel={`${label}, hold to repeat`}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={() => actions.sendKey(keyInput(keyId))}
    >
      <Icon size={22} color={colors.textSecondary} strokeWidth={2.3} />
    </Pressable>
  )
}

/** Dictation profile: Esc above, Enter left, Backspace below, Hide right. */
export function DictationRing({
  actions,
  onEnter,
  onHide,
  onDiscard
}: {
  actions: KeyActions
  onEnter: () => void
  onHide: () => void
  onDiscard: () => void
}) {
  return (
    <>
      <Pressable
        style={[styles.satellite, styles.up]}
        onPress={() => {
          triggerSelection()
          actions.sendKey(keyInput('escape'))
        }}
        accessibilityRole="button"
        accessibilityLabel="Escape: interrupt"
      >
        <Hand size={20} color={colors.textSecondary} strokeWidth={2.2} />
      </Pressable>
      <Pressable
        style={[styles.satellite, styles.left, styles.enter]}
        onPress={onEnter}
        accessibilityRole="button"
        accessibilityLabel="Enter"
      >
        <CornerDownLeft size={22} color={colors.bgBase} strokeWidth={2.4} />
      </Pressable>
      <RepeatKey
        keyId="backspace"
        position={styles.down}
        Icon={Delete}
        label="Backspace"
        actions={actions}
      />
      <Pressable
        style={[styles.satellite, styles.right]}
        onPress={onHide}
        onLongPress={() => {
          // An accidental recording: throw it away instead of inserting it.
          triggerMediumImpact()
          onDiscard()
        }}
        accessibilityRole="button"
        accessibilityLabel="Hide the pad"
        accessibilityHint="Long press to discard the recording"
      >
        <X size={20} color={colors.textSecondary} strokeWidth={2.2} />
      </Pressable>
    </>
  )
}

/** The top-right corner: switches to the other profile, showing the profile it switches to. */
export function SwapCorner({
  profile,
  onSwap
}: {
  profile: 'dictation' | 'arrows'
  onSwap: () => void
}) {
  const Icon = profile === 'dictation' ? Move : Mic
  return (
    <Pressable
      style={[styles.corner, styles.cornerTopRight]}
      onPress={() => {
        triggerSelection()
        onSwap()
      }}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={profile === 'dictation' ? 'Show arrow keys' : 'Show dictation'}
    >
      <Icon size={16} color={colors.textSecondary} strokeWidth={2.3} />
    </Pressable>
  )
}

/** Dictation profile: ↑ top-left and ↓ bottom-left around Enter, for picking an option without swapping. */
export function DictationCornerArrows({ actions }: { actions: KeyActions }) {
  return (
    <>
      {(
        [
          ['arrowUp', styles.cornerTopLeft, ChevronUp, 'Up'],
          ['arrowDown', styles.cornerBottomLeft, ChevronDown, 'Down']
        ] as const
      ).map(([keyId, position, Icon, label]) => (
        <Pressable
          key={keyId}
          style={[styles.corner, position]}
          onPressIn={() => {
            triggerSelection()
            actions.startRepeat(keyInput(keyId))
          }}
          onPressOut={actions.stopRepeat}
          hitSlop={4}
          accessibilityRole="button"
          accessibilityLabel={`${label}, hold to repeat`}
          accessibilityActions={[{ name: 'activate' }]}
          onAccessibilityAction={() => actions.sendKey(keyInput(keyId))}
        >
          <Icon size={18} color={colors.textSecondary} strokeWidth={2.4} />
        </Pressable>
      ))}
    </>
  )
}

/** Arrows profile: a D-pad around Enter, for Claude's multiple-choice questions. */
export function ArrowRing({ actions }: { actions: KeyActions }) {
  return (
    <>
      <RepeatKey
        keyId="arrowUp"
        position={styles.up}
        Icon={ChevronUp}
        label="Up"
        actions={actions}
      />
      <RepeatKey
        keyId="arrowLeft"
        position={styles.left}
        Icon={ChevronLeft}
        label="Left"
        actions={actions}
      />
      <RepeatKey
        keyId="arrowDown"
        position={styles.down}
        Icon={ChevronDown}
        label="Down"
        actions={actions}
      />
      <RepeatKey
        keyId="arrowRight"
        position={styles.right}
        Icon={ChevronRight}
        label="Right"
        actions={actions}
      />
    </>
  )
}
