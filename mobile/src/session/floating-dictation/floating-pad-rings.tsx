import { Pressable, Text } from 'react-native'
import {
  ArrowDownToLine,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CornerDownLeft,
  Delete,
  Mic,
  Gamepad2,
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
import { GlassFill, useGlassKey } from './pad-glass'

// xterm's Ctrl+End, the same bytes a hardware keyboard sends: jumps to the bottom of the output.
const CTRL_END: TerminalLiveAccessoryInput = { bytes: '\x1b[1;5F' }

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
  const glass = useGlassKey()
  return (
    <Pressable
      style={[styles.satellite, position, glass]}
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
      <GlassFill />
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
  const glass = useGlassKey()
  return (
    <>
      <Pressable
        style={[styles.satellite, styles.up, glass]}
        onPress={() => {
          triggerSelection()
          actions.sendKey(keyInput('escape'))
        }}
        accessibilityRole="button"
        accessibilityLabel="Escape: interrupt"
      >
        <GlassFill />
        <Text style={styles.escText}>Esc</Text>
      </Pressable>
      <Pressable
        style={[styles.satellite, styles.left, styles.enter, glass]}
        onPress={onEnter}
        accessibilityRole="button"
        accessibilityLabel="Enter"
      >
        <GlassFill />
        <CornerDownLeft size={22} color={colors.textPrimary} strokeWidth={2.4} />
      </Pressable>
      <RepeatKey
        keyId="backspace"
        position={styles.down}
        Icon={Delete}
        label="Backspace"
        actions={actions}
      />
      <Pressable
        style={[styles.satellite, styles.right, glass]}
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
        <GlassFill />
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
  const glass = useGlassKey()
  const Icon = profile === 'dictation' ? Gamepad2 : Mic
  return (
    <Pressable
      style={[styles.corner, styles.cornerTopRight, glass]}
      onPress={() => {
        triggerSelection()
        onSwap()
      }}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={profile === 'dictation' ? 'Show arrow keys' : 'Show dictation'}
    >
      <GlassFill />
      <Icon size={20} color={colors.textSecondary} strokeWidth={2.2} />
    </Pressable>
  )
}

/** Dictation profile corners: ↑ top-left and ↓ bottom-left around Enter, Ctrl+End (to the bottom) bottom-right. */
export function DictationCornerArrows({ actions }: { actions: KeyActions }) {
  const glass = useGlassKey()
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
          style={[styles.corner, position, glass]}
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
          <GlassFill />
          <Icon size={22} color={colors.textSecondary} strokeWidth={2.3} />
        </Pressable>
      ))}
      <Pressable
        style={[styles.corner, styles.cornerBottomRight, glass]}
        onPress={() => {
          triggerSelection()
          actions.sendKey(CTRL_END)
        }}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="Ctrl+End: scroll to the bottom"
      >
        <GlassFill />
        <ArrowDownToLine size={22} color={colors.textSecondary} strokeWidth={2.3} />
      </Pressable>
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
