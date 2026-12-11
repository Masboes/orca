import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, View, StyleSheet } from 'react-native'
import { Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import * as SplashScreen from 'expo-splash-screen'
import * as SystemUI from 'expo-system-ui'
import { useFonts } from 'expo-font'
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular'
import { Lora_400Regular_Italic } from '@expo-google-fonts/lora/400Regular_Italic'
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold'
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold'
import * as Notifications from 'expo-notifications'
import * as Linking from 'expo-linking'
import { colors, statusBarStyle } from '../src/theme/mobile-theme'
import { OrcaLogo } from '../src/components/OrcaLogo'
import { RpcClientProvider } from '../src/transport/client-context'
import { getNotificationNavigationTarget } from '../src/notifications/notification-routing'
import { useOpenNotificationRoute } from '../src/notifications/use-open-notification-route'
import { loadHostCatalog } from '../src/transport/host-store'
import { extractPairingCodeFromUrl } from '../src/transport/pairing'
import { recoverMobileRelayPairing } from '../src/transport/mobile-relay-pairing-recovery'
import { loadFullscreenMode, useFullscreenMode } from '../src/layout/fullscreen-mode'
import { useFullscreenNavigationBar } from '../src/layout/use-fullscreen-navigation-bar'
import {
  loadAwakeWhileAgentWorks,
  loadHideGestureLine,
  useHideGestureLine
} from '../src/layout/screen-preferences'
import { loadCloudDictation } from '../src/dictation/cloud-dictation-settings'
import { sweepLeftoverDictationClips } from '../src/dictation/cloud-dictation-recording'
import { loadHostPictures } from '../src/home/host-pictures'
import { loadDictationAutoSend } from '../src/dictation/dictation-auto-send'
import { loadOpenLastServer } from '../src/home/open-last-server'
import { installCrashRecorder } from '../modules/app-exit-reasons'
import { setAppForeground } from '../src/transport/app-foreground'
import { loadLastSessions } from '../src/worktree/last-session-by-host'
import { loadSidebarWidthLocked } from '../src/layout/sidebar-width-lock'
import { loadSidebarOnRight } from '../src/layout/sidebar-side'
import { loadSessionBottomBarHidden } from '../src/session/session-bottom-bar'
import { loadHideAgentFooter } from '../src/terminal/agent-footer-rows'
import {
  loadPadGlass,
  loadPadOpacity,
  loadPadRightKey,
  loadPadScrollOpacity
} from '../src/session/floating-dictation/pad-opacity'
import { loadPadWords } from '../src/session/floating-dictation/pad-words'
import { loadTalkTimerShown, loadVoiceLook } from '../src/session/floating-dictation/voice-look'
import { loadDictationCues } from '../src/dictation/dictation-cues'
import { loadDictationMarker } from '../src/dictation/dictation-marker'
import { loadDictationTalkTime } from '../src/dictation/dictation-talk-time'

// Why: keeps the native splash screen visible until the React tree is mounted
// and ready to render. Without this the user sees a blank white/black frame
// between the native splash and the first React paint.
SplashScreen.preventAutoHideAsync()

// The Android window background defaults to the splash colour, which shows
// through as a near-black flash whenever a pane relayouts (rotation, fold).
// Paint it with the active theme's page colour instead.
void SystemUI.setBackgroundColorAsync(colors.bgBase)

// Why: without this, expo-notifications silently drops notifications when
// the app is in the foreground. Setting all three to true makes iOS/Android
// display the banner, play the sound, and show the badge even while the
// app is active. This runs once at module load time before any notification
// is scheduled.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
})

export default function RootLayout() {
  const router = useRouter()
  const openNotificationRoute = useOpenNotificationRoute()
  const handledNotificationIdsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    // Why: pairing publication is journaled across process death; startup must
    // reconcile the server result before another scan can replace that journal.
    void recoverMobileRelayPairing()
  }, [])

  // Why: route `orca://pair?...` deep links to the confirm screen so
  // the same pairing flow runs whether the link arrived via QR scan,
  // paste, AirDrop, Messages, or `xcrun simctl openurl`. getInitialURL
  // covers cold-start (link tapped while app was closed); the listener
  // covers warm-start (link tapped while app is in memory).
  useEffect(() => {
    function handleUrl(url: string) {
      const code = extractPairingCodeFromUrl(url)
      if (code) {
        // Why: Android camera launches can leave Expo Router's unmatched
        // `orca://pair` route underneath this screen; replacing keeps cancel
        // and edge-back from revealing the router error page.
        router.replace({ pathname: '/pair-confirm', params: { code } })
      }
    }

    void Linking.getInitialURL().then((url) => {
      if (url) {
        handleUrl(url)
      }
    })

    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url))
    return () => sub.remove()
  }, [router])

  // ─── Notification tap routing ───
  // Why: iOS delivers local notification taps through expo-notifications,
  // not Linking. Route both cold-start and warm-start responses to the host
  // and worktree that scheduled the notification.
  useEffect(() => {
    let disposed = false

    function clearLastNotificationResponse() {
      try {
        Notifications.clearLastNotificationResponse()
      } catch {
        // Older native shells may not expose the clear API; duplicate guards
        // still protect the current JS runtime.
      }
    }

    function getInitialNotificationResponse(): Notifications.NotificationResponse | null {
      try {
        return Notifications.getLastNotificationResponse()
      } catch {
        return null
      }
    }

    async function getNavigationTarget(data: unknown) {
      const hosts = await loadHostCatalog().catch(() => null)
      return getNotificationNavigationTarget(data, {
        knownHostIds: hosts ? new Set(hosts.map((host) => host.id)) : undefined,
        credentialStatusByHostId: hosts
          ? new Map(hosts.map((host) => [host.id, host.credentialStatus]))
          : undefined
      })
    }

    async function handleNotificationResponse(response: Notifications.NotificationResponse) {
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
        clearLastNotificationResponse()
        return
      }

      const notificationId = response.notification.request.identifier
      if (handledNotificationIdsRef.current.has(notificationId)) {
        return
      }
      handledNotificationIdsRef.current.add(notificationId)
      // Why: RootLayout never unmounts, so cap this tap-dedup set (FIFO) rather
      // than letting it grow one id per notification tapped for the app's life.
      if (handledNotificationIdsRef.current.size > 256) {
        const oldest = handledNotificationIdsRef.current.values().next().value
        if (oldest !== undefined) {
          handledNotificationIdsRef.current.delete(oldest)
        }
      }

      const target = await getNavigationTarget(response.notification.request.content.data)
      clearLastNotificationResponse()
      if (disposed) {
        return
      }
      if (target) {
        openNotificationRoute(target)
      }
    }

    const initialResponse = getInitialNotificationResponse()
    if (initialResponse) {
      void handleNotificationResponse(initialResponse)
    }

    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      void handleNotificationResponse(response)
    })
    return () => {
      disposed = true
      sub.remove()
    }
  }, [openNotificationRoute])
  // ─── End notification tap routing ───

  // Why: hide the native splash only once the navigation Stack has been laid
  // out — this is the earliest moment the user will see actual app content.
  // Previously the splash hid when a placeholder View rendered, leaving a
  // grey gap before the real screen appeared.
  // Hold the splash until the serif is resolved, so prose does not paint in the
  // fallback face and reflow a frame later.
  const [navigatorReady, setNavigatorReady] = useState(false)
  const [fontsLoaded, fontError] = useFonts({
    Lora_400Regular,
    Lora_400Regular_Italic,
    Lora_600SemiBold,
    Lora_700Bold
  })

  const onNavigatorLayout = useCallback(() => setNavigatorReady(true), [])

  const fullscreen = useFullscreenMode()
  const hideGestureLine = useHideGestureLine()
  useFullscreenNavigationBar(fullscreen || hideGestureLine)
  useEffect(() => {
    setAppForeground(AppState.currentState === 'active')
    const sub = AppState.addEventListener('change', (state) => setAppForeground(state === 'active'))
    return () => sub.remove()
  }, [])
  useEffect(() => {
    void loadFullscreenMode()
    installCrashRecorder()
    void loadLastSessions()
    void loadCloudDictation()
    sweepLeftoverDictationClips()
    void loadHostPictures()
    void loadDictationAutoSend()
    void loadPadOpacity()
    void loadPadGlass()
    void loadPadRightKey()
    void loadPadWords()
    void loadPadScrollOpacity()
    void loadOpenLastServer()
    void loadSidebarWidthLocked()
    void loadSidebarOnRight()
    void loadSessionBottomBarHidden()
    void loadHideAgentFooter()
    void loadVoiceLook()
    void loadTalkTimerShown()
    void loadDictationCues()
    void loadHideGestureLine()
    void loadAwakeWhileAgentWorks()
    void loadDictationMarker()
    void loadDictationTalkTime()
  }, [])

  // Why an effect and not the layout callback: onLayout fires once, so if the
  // face resolves after it the splash would never be dismissed. A font failure
  // must dismiss it too — a missing serif is worth shipping over a dead launch.
  useEffect(() => {
    if (navigatorReady && (fontsLoaded || fontError)) {
      void SplashScreen.hideAsync()
    }
  }, [navigatorReady, fontsLoaded, fontError])

  return (
    <RpcClientProvider>
      <View style={styles.root} onLayout={onNavigatorLayout}>
        <StatusBar style={statusBarStyle} hidden={fullscreen} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bgPanel },
            headerTintColor: colors.textPrimary,
            headerTitleStyle: { fontSize: 16, fontWeight: '600' },
            contentStyle: { backgroundColor: colors.bgBase },
            headerShadowVisible: false
            // Why: deliberately no `orientation` screenOption. react-native-screens
            // has no value that respects the device rotation lock — even 'default'
            // calls setRequestedOrientation(UNSPECIFIED) at runtime, overriding the
            // manifest. Leaving it unset lets the manifest's "fullUser" (set by the
            // android-respect-rotation-lock config plugin) honor the auto-rotate lock.
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
              headerTitle: () => <OrcaLogo size={22} />
            }}
          />
          <Stack.Screen name="pair-scan" options={{ headerShown: false }} />
          <Stack.Screen name="pair" options={{ headerShown: false }} />
          <Stack.Screen name="pair-confirm" options={{ headerShown: false }} />
          <Stack.Screen
            name="mobile-onboarding"
            options={{ headerShown: false, presentation: 'modal', gestureEnabled: false }}
          />
          <Stack.Screen name="settings" options={{ headerShown: false }} />
          <Stack.Screen name="terminal-settings" options={{ headerShown: false }} />
          <Stack.Screen name="native-chat-settings" options={{ headerShown: false }} />
          <Stack.Screen name="browser-settings" options={{ headerShown: false }} />
          <Stack.Screen name="voice-settings" options={{ headerShown: false }} />
          <Stack.Screen name="notifications" options={{ headerShown: false }} />
          <Stack.Screen name="troubleshoot" options={{ headerShown: false }} />
          <Stack.Screen name="connection-log" options={{ headerShown: false }} />
          <Stack.Screen name="about" options={{ headerShown: false }} />
          <Stack.Screen name="h" options={{ headerShown: false }} />
        </Stack>
      </View>
    </RpcClientProvider>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bgBase
  }
})
