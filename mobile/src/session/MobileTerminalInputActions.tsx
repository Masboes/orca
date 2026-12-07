import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native'
import { ImagePlus, Mic } from 'lucide-react-native'
import { colors } from '../theme/mobile-theme'

type DictationState = {
  readonly isStarting: boolean
  readonly isRecording: boolean
  readonly isProcessing: boolean
}

type MobileTerminalInputActionsProps = {
  readonly canSend: boolean
  /** Mic availability; differs from canSend when dictation needs no desktop (ElevenLabs). */
  readonly canDictate?: boolean
  /** False where the bar shows its own dictation panel instead of the round mic button. */
  readonly showMic?: boolean
  readonly isAttaching: boolean
  readonly dictation: DictationState
  readonly dictationMode: 'toggle' | 'hold'
  readonly buttonStyle: StyleProp<ViewStyle>
  readonly activeButtonStyle: StyleProp<ViewStyle>
  readonly disabledButtonStyle: StyleProp<ViewStyle>
  readonly onAttachImage: () => void
  readonly onAttachFile: () => void
  readonly onDictationToggle: () => void
  readonly onDictationPressIn: () => void
  readonly onDictationPressOut: () => void
  readonly onDictationCancel: () => void
}

// Image + mic peer actions shared by the live and buffered input bars so both
// surfaces offer identical multimodal entry points (and the JSX lives once).
export function MobileTerminalInputActions({
  canSend,
  canDictate = canSend,
  showMic = true,
  isAttaching,
  dictation,
  dictationMode,
  buttonStyle,
  activeButtonStyle,
  disabledButtonStyle,
  onAttachImage,
  onAttachFile,
  onDictationToggle,
  onDictationPressIn,
  onDictationPressOut,
  onDictationCancel
}: MobileTerminalInputActionsProps) {
  const dictationActive = dictation.isStarting || dictation.isRecording
  // An active dictation can always be stopped, even while the desktop reconnects.
  const micEnabled = canDictate || dictationActive || dictation.isProcessing
  return (
    <>
      <Pressable
        style={[buttonStyle, (!canSend || isAttaching) && disabledButtonStyle]}
        disabled={!canSend || isAttaching}
        // Tap opens the photo library; long-press picks a file. Uploads via host
        // RPC so SSH/remote sessions attach the same as local ones.
        onPress={onAttachImage}
        onLongPress={onAttachFile}
        delayLongPress={350}
        accessibilityLabel={isAttaching ? 'Sending image' : 'Attach a photo'}
        accessibilityHint="Long press to attach a file instead"
      >
        {isAttaching ? (
          <ActivityIndicator size="small" color={colors.textSecondary} />
        ) : (
          <ImagePlus size={20} color={colors.onSurfaceVariant} strokeWidth={2} />
        )}
      </Pressable>
      {showMic ? (
        <Pressable
          style={[
            buttonStyle,
            dictationActive && activeButtonStyle,
            !micEnabled && disabledButtonStyle
          ]}
          disabled={!micEnabled}
          onPress={dictationMode === 'toggle' ? onDictationToggle : undefined}
          onPressIn={dictationMode === 'hold' ? onDictationPressIn : undefined}
          onPressOut={dictationMode === 'hold' ? onDictationPressOut : undefined}
          onLongPress={
            dictationMode === 'toggle'
              ? () => {
                  if (dictation.isRecording || dictation.isProcessing) {
                    onDictationCancel()
                  }
                }
              : undefined
          }
          accessibilityLabel={
            dictation.isRecording
              ? 'Stop voice dictation'
              : dictation.isProcessing
                ? 'Cancel voice dictation'
                : dictation.isStarting
                  ? 'Starting voice dictation'
                  : 'Start voice dictation'
          }
        >
          {dictation.isProcessing ? (
            <ActivityIndicator size="small" color={colors.textSecondary} />
          ) : (
            <Mic
              size={17}
              color={dictationActive ? colors.textPrimary : colors.textSecondary}
              strokeWidth={2.4}
            />
          )}
        </Pressable>
      ) : null}
    </>
  )
}
