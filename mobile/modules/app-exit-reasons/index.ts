import { Platform } from 'react-native'
import { requireOptionalNativeModule } from 'expo-modules-core'

export type AppExit = {
  timestamp: number
  reason: string
  description: string | null
  importance: number
  status: number
}

type AppExitReasonsNative = {
  installCrashRecorder(): boolean
  lastCrash(): string | null
  recentExits(limit: number): AppExit[]
}

// Optional: an older build without the module keeps working and simply shows no history.
const native =
  Platform.OS === 'android'
    ? requireOptionalNativeModule<AppExitReasonsNative>('AppExitReasons')
    : null

export function installCrashRecorder(): void {
  native?.installCrashRecorder()
}

export function lastCrash(): string | null {
  return native?.lastCrash() ?? null
}

export function recentExits(limit = 8): AppExit[] {
  return native?.recentExits(limit) ?? []
}
