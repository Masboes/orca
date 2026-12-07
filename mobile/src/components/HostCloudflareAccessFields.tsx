import { useEffect, useState } from 'react'
import { Text, TextInput, type StyleProp, type TextStyle } from 'react-native'
import { colors, spacing } from '../theme/mobile-theme'
import {
  cloudflareAccessHostname,
  getCachedCloudflareAccess,
  isValidCloudflareAccessValue,
  type CloudflareAccessCredentials
} from '../transport/cloudflare-access-headers'

const EMPTY = { clientId: '', clientSecret: '' }

function isTlsEndpoint(endpoint: string): boolean {
  try {
    return new URL(endpoint).protocol === 'wss:'
  } catch {
    return false
  }
}

/** Form state for the token fields. They show the token of the address being edited, so a token never moves hosts. */
export function useHostCloudflareAccessForm(targetEndpoint: string | null) {
  const [clientId, setClientId] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [stored, setStored] = useState(EMPTY)
  const [shownHostname, setShownHostname] = useState<string | null>(null)
  const hostname = targetEndpoint ? cloudflareAccessHostname(targetEndpoint) : null

  useEffect(() => {
    if (!targetEndpoint || hostname === shownHostname) {
      return
    }
    const cached = getCachedCloudflareAccess(targetEndpoint) ?? EMPTY
    setShownHostname(hostname)
    setStored({ clientId: cached.clientId, clientSecret: cached.clientSecret })
    setClientId(cached.clientId)
    setClientSecret(cached.clientSecret)
  }, [hostname, shownHostname, targetEndpoint])

  // Tokens only travel on wss://, so a plain ws:// address cannot use one.
  const editable = hostname !== null && targetEndpoint !== null && isTlsEndpoint(targetEndpoint)
  const id = clientId.trim()
  const secret = clientSecret.trim()
  const credentials: CloudflareAccessCredentials | null = id
    ? { clientId: id, clientSecret: secret }
    : null
  return {
    clientId,
    clientSecret,
    setClientId,
    setClientSecret,
    editable,
    credentials,
    /** The fields' values are now what is stored (a save kept them even though the rest failed). */
    markStored: () => setStored({ clientId: id, clientSecret: secret }),
    changed:
      editable &&
      hostname === shownHostname &&
      (id !== stored.clientId || secret !== stored.clientSecret),
    // Both or neither, and only visible ASCII so a bad paste cannot reach native errors.
    incomplete:
      editable &&
      (id.length > 0 !== secret.length > 0 ||
        (id.length > 0 &&
          !(isValidCloudflareAccessValue(id) && isValidCloudflareAccessValue(secret))))
  }
}

type Props = {
  clientId: string
  clientSecret: string
  onChangeClientId: (value: string) => void
  onChangeClientSecret: (value: string) => void
  // The edit screen's own field styles, so these rows match Name and Address.
  labelStyle: StyleProp<TextStyle>
  inputStyle: StyleProp<TextStyle>
  hintStyle: StyleProp<TextStyle>
  /** False unless the address is wss:// with a hostname: tokens are kept per hostname and sent only over TLS. */
  editable: boolean
}

/** Cloudflare Access service token for an address behind Access, such as a tunnel hostname; both or neither. */
export function HostCloudflareAccessFields({
  clientId,
  clientSecret,
  onChangeClientId,
  onChangeClientSecret,
  labelStyle,
  inputStyle,
  hintStyle,
  editable
}: Props) {
  return (
    <>
      <Text style={labelStyle}>Cloudflare Access (optional)</Text>
      <TextInput
        style={inputStyle}
        accessibilityLabel="Cloudflare Access client ID"
        value={clientId}
        editable={editable}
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
        editable={editable}
        onChangeText={onChangeClientSecret}
        placeholder="Client secret"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        secureTextEntry
      />
      <Text style={hintStyle}>
        For a wss:// address behind Cloudflare Access, such as a tunnel hostname. Kept in this
        phone's secure storage per hostname and sent only on encrypted connections to it.
      </Text>
    </>
  )
}
