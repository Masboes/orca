import {
  getMicrophonePermissionsAsync,
  requestMicrophonePermissionsAsync
} from '@orca/expo-two-way-audio'

/**
 * The mic permission, asked only when missing: a request flashes Android's permission screen even when
 * granted, which pauses and resumes the app (audio focus asked again, a connection probe) on every start.
 */
export async function ensureMicrophonePermission(): Promise<{ granted: boolean }> {
  const current = await getMicrophonePermissionsAsync().catch(() => null)
  return current?.granted ? current : requestMicrophonePermissionsAsync()
}
