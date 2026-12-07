import { Text, TextInput, type StyleProp, type TextStyle } from 'react-native'
import { colors, spacing } from '../theme/mobile-theme'

type Props = {
  clientId: string
  clientSecret: string
  onChangeClientId: (value: string) => void
  onChangeClientSecret: (value: string) => void
  // The edit screen's own field styles, so these rows match Name and Address.
  labelStyle: StyleProp<TextStyle>
  inputStyle: StyleProp<TextStyle>
  hintStyle: StyleProp<TextStyle>
}

/** Cloudflare Access service token for an address behind Access, such as a tunnel hostname; both or neither. */
export function HostCloudflareAccessFields({
  clientId,
  clientSecret,
  onChangeClientId,
  onChangeClientSecret,
  labelStyle,
  inputStyle,
  hintStyle
}: Props) {
  return (
    <>
      <Text style={labelStyle}>Cloudflare Access (optional)</Text>
      <TextInput
        style={inputStyle}
        accessibilityLabel="Cloudflare Access client ID"
        value={clientId}
        onChangeText={onChangeClientId}
        placeholder="Client ID"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
      />
      <TextInput
        style={[inputStyle, { marginTop: spacing.sm }]}
        accessibilityLabel="Cloudflare Access client secret"
        value={clientSecret}
        onChangeText={onChangeClientSecret}
        placeholder="Client secret"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        secureTextEntry
      />
      <Text style={hintStyle}>
        For an address behind Cloudflare Access, such as a tunnel hostname. Kept in this phone's
        secure storage and sent with every connection to this hostname.
      </Text>
    </>
  )
}
