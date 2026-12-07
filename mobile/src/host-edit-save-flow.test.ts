import { createElement } from 'react'
import { act, create, type ReactTestRenderer } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import EditHostScreen from '../app/h/[hostId]/edit'

const dependencies = vi.hoisted(() => ({
  back: vi.fn(),
  forceReconnectHost: vi.fn(),
  loadHosts: vi.fn(),
  primeHosts: vi.fn(),
  updateHostNameAndEndpoint: vi.fn(),
  saveCloudflareAccessCredentials: vi.fn(),
  hostId: 'host-1' as string | undefined
}))

vi.mock('./components/HostPictureField', () => ({ HostPictureField: () => null }))

vi.mock('react-native', () => ({
  ActivityIndicator: 'ActivityIndicator',
  KeyboardAvoidingView: 'KeyboardAvoidingView',
  Platform: { OS: 'ios' },
  Pressable: 'Pressable',
  ScrollView: 'ScrollView',
  StyleSheet: { create: (styles: unknown) => styles },
  Text: 'Text',
  TextInput: 'TextInput',
  View: 'View'
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ bottom: 0, left: 0, right: 0, top: 0 })
}))

vi.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ hostId: dependencies.hostId }),
  useRouter: () => ({ back: dependencies.back })
}))

vi.mock('lucide-react-native', () => ({
  ChevronLeft: 'ChevronLeft'
}))

vi.mock('./transport/host-store', () => ({
  loadHosts: dependencies.loadHosts,
  updateHostNameAndEndpoint: dependencies.updateHostNameAndEndpoint
}))

vi.mock('./transport/cloudflare-access-credentials', () => ({
  saveCloudflareAccessCredentials: dependencies.saveCloudflareAccessCredentials
}))

vi.mock('./transport/client-context', () => ({
  useForceReconnect: () => dependencies.forceReconnectHost,
  usePrimeHosts: () => dependencies.primeHosts
}))

const HOST_FIXTURE = {
  id: 'host-1',
  name: 'Desk',
  endpoint: 'ws://192.168.1.10:6768',
  deviceToken: 'token',
  publicKeyB64: 'public-key',
  lastConnected: 1
}

async function renderEditHostRoute(): Promise<ReactTestRenderer> {
  let renderer: ReactTestRenderer | null = null
  await act(async () => {
    renderer = create(createElement(EditHostScreen))
    await Promise.resolve()
  })
  if (!renderer) {
    throw new Error('Edit host route did not render')
  }
  return renderer
}

function setFieldValue(
  renderer: ReactTestRenderer,
  accessibilityLabel:
    | 'Name'
    | 'Address'
    | 'Cloudflare Access client ID'
    | 'Cloudflare Access client secret',
  value: string
): void {
  const input = renderer.root
    .findAllByType('TextInput')
    .find((node) => node.props.accessibilityLabel === accessibilityLabel)
  if (!input) {
    throw new Error(`${accessibilityLabel} input not found`)
  }
  act(() => {
    input.props.onChangeText(value)
  })
}

function findSaveButton(renderer: ReactTestRenderer) {
  const button = renderer.root
    .findAllByType('Pressable')
    .find((node) => node.props.accessibilityLabel === 'Save host')
  if (!button) {
    throw new Error('Save button not found')
  }
  return button
}

async function pressSave(renderer: ReactTestRenderer): Promise<void> {
  const button = findSaveButton(renderer)
  await act(async () => {
    button.props.onPress()
    await Promise.resolve()
    await Promise.resolve()
  })
}

function findText(renderer: ReactTestRenderer, match: string): boolean {
  return renderer.root.findAllByType('Text').some((node) => {
    const children = node.props.children
    if (typeof children === 'string') {
      return children.includes(match)
    }
    if (Array.isArray(children)) {
      return children.join('').includes(match)
    }
    return false
  })
}

describe('edit host handleSave', () => {
  beforeEach(() => {
    dependencies.hostId = 'host-1'
    dependencies.back.mockReset()
    dependencies.forceReconnectHost.mockReset().mockResolvedValue(undefined)
    dependencies.loadHosts.mockReset().mockResolvedValue([HOST_FIXTURE])
    dependencies.primeHosts.mockReset()
    dependencies.updateHostNameAndEndpoint.mockReset().mockResolvedValue(undefined)
    dependencies.saveCloudflareAccessCredentials.mockReset().mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rename-only save updates only the name and does not reconnect', async () => {
    const storedEndpoint = 'wss://Desk.Example.com/%6Fruntime?route=%72ed'
    dependencies.loadHosts.mockResolvedValueOnce([{ ...HOST_FIXTURE, endpoint: storedEndpoint }])
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', '  wss://%64esk.example.com:443  ')
    setFieldValue(renderer, 'Name', 'Home Desk')

    expect(findText(renderer, `Connects to ${storedEndpoint}`)).toBe(true)
    await pressSave(renderer)

    expect(dependencies.updateHostNameAndEndpoint).toHaveBeenCalledWith('host-1', {
      name: 'Home Desk'
    })
    expect(dependencies.forceReconnectHost).not.toHaveBeenCalled()
    expect(dependencies.back).toHaveBeenCalledTimes(1)

    act(() => renderer.unmount())
  })

  it('endpoint-only save updates only the endpoint and reconnects', async () => {
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', '192.168.1.20:6768')
    await pressSave(renderer)

    expect(dependencies.updateHostNameAndEndpoint).toHaveBeenCalledWith('host-1', {
      endpoint: 'ws://192.168.1.20:6768'
    })
    expect(dependencies.forceReconnectHost).toHaveBeenCalledWith('host-1')
    expect(dependencies.back).toHaveBeenCalledTimes(1)

    act(() => renderer.unmount())
  })

  it('moves to a Cloudflare address with its token, saved before the endpoint, then reconnects', async () => {
    const order: string[] = []
    dependencies.saveCloudflareAccessCredentials.mockImplementation(async () => {
      order.push('token')
    })
    dependencies.updateHostNameAndEndpoint.mockImplementation(async () => {
      order.push('endpoint')
    })
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', 'wss://desk.example.com')
    setFieldValue(renderer, 'Cloudflare Access client ID', ' id.access ')
    setFieldValue(renderer, 'Cloudflare Access client secret', 'secret')
    await pressSave(renderer)

    expect(dependencies.saveCloudflareAccessCredentials).toHaveBeenCalledWith(
      'wss://desk.example.com:443',
      { clientId: 'id.access', clientSecret: 'secret' }
    )
    expect(order).toEqual(['token', 'endpoint'])
    expect(dependencies.forceReconnectHost).toHaveBeenCalledWith('host-1')
    act(() => renderer.unmount())
  })

  it('does not carry a stored token to a new hostname', async () => {
    const { setCachedCloudflareAccess, resetCloudflareAccessCacheForTests } =
      await import('./transport/cloudflare-access-headers')
    setCachedCloudflareAccess('desk.example.com', { clientId: 'id.access', clientSecret: 'secret' })
    dependencies.loadHosts.mockResolvedValueOnce([
      { ...HOST_FIXTURE, endpoint: 'wss://desk.example.com:443' }
    ])
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', 'wss://other.example.org')
    await act(async () => {
      await Promise.resolve()
    })
    const secret = renderer.root
      .findAllByType('TextInput')
      .find((node) => node.props.accessibilityLabel === 'Cloudflare Access client secret')
    expect(secret?.props.value).toBe('')
    await pressSave(renderer)
    expect(dependencies.saveCloudflareAccessCredentials).not.toHaveBeenCalled()
    act(() => renderer.unmount())
    resetCloudflareAccessCacheForTests()
  })

  it('puts the old token back when the address save fails', async () => {
    dependencies.saveCloudflareAccessCredentials.mockResolvedValueOnce(null)
    dependencies.updateHostNameAndEndpoint.mockRejectedValueOnce(new Error('disk full'))
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', 'wss://desk.example.com')
    setFieldValue(renderer, 'Cloudflare Access client ID', 'id.access')
    setFieldValue(renderer, 'Cloudflare Access client secret', 'secret')
    await pressSave(renderer)
    await act(async () => {
      await Promise.resolve()
    })
    expect(dependencies.saveCloudflareAccessCredentials).toHaveBeenNthCalledWith(
      2,
      'wss://desk.example.com:443',
      null
    )
    expect(dependencies.back).not.toHaveBeenCalled()
    act(() => renderer.unmount())
  })

  it('leaves the new token alone when the old one could not be read', async () => {
    dependencies.saveCloudflareAccessCredentials.mockResolvedValueOnce(undefined)
    dependencies.updateHostNameAndEndpoint.mockRejectedValueOnce(new Error('disk full'))
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', 'wss://desk.example.com')
    setFieldValue(renderer, 'Cloudflare Access client ID', 'id.access')
    setFieldValue(renderer, 'Cloudflare Access client secret', 'secret')
    await pressSave(renderer)
    expect(dependencies.saveCloudflareAccessCredentials).toHaveBeenCalledTimes(1)
    // Clearing the fields and saving again must now remove the token that stayed.
    setFieldValue(renderer, 'Cloudflare Access client ID', '')
    setFieldValue(renderer, 'Cloudflare Access client secret', '')
    await pressSave(renderer)
    expect(dependencies.saveCloudflareAccessCredentials).toHaveBeenLastCalledWith(
      'wss://desk.example.com:443',
      null
    )
    act(() => renderer.unmount())
  })

  it('will not save half a Cloudflare token', async () => {
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', 'wss://desk.example.com')
    setFieldValue(renderer, 'Cloudflare Access client ID', 'id.access')
    expect(findSaveButton(renderer).props.disabled).toBe(true)
    setFieldValue(renderer, 'Cloudflare Access client secret', 'secret')
    expect(findSaveButton(renderer).props.disabled).toBe(false)
    act(() => renderer.unmount())
  })

  it('saves name and endpoint together in one call, then reconnects', async () => {
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Name', 'Home Desk')
    setFieldValue(renderer, 'Address', '192.168.1.20:6768')
    await pressSave(renderer)

    expect(dependencies.updateHostNameAndEndpoint).toHaveBeenCalledTimes(1)
    expect(dependencies.updateHostNameAndEndpoint).toHaveBeenCalledWith('host-1', {
      name: 'Home Desk',
      endpoint: 'ws://192.168.1.20:6768'
    })
    expect(dependencies.forceReconnectHost).toHaveBeenCalledWith('host-1')
    expect(dependencies.back).toHaveBeenCalledTimes(1)

    act(() => renderer.unmount())
  })

  it('navigates back without saving or reconnecting when nothing changed', async () => {
    const renderer = await renderEditHostRoute()
    await pressSave(renderer)

    expect(dependencies.updateHostNameAndEndpoint).not.toHaveBeenCalled()
    expect(dependencies.forceReconnectHost).not.toHaveBeenCalled()
    expect(dependencies.back).toHaveBeenCalledTimes(1)

    act(() => renderer.unmount())
  })

  it('shows the error and does not navigate back or reconnect when the save rejects', async () => {
    dependencies.updateHostNameAndEndpoint.mockRejectedValueOnce(new Error('Host not found'))
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Name', 'Home Desk')
    await pressSave(renderer)

    expect(findText(renderer, 'Host not found')).toBe(true)
    expect(dependencies.forceReconnectHost).not.toHaveBeenCalled()
    expect(dependencies.back).not.toHaveBeenCalled()

    act(() => renderer.unmount())
  })

  it('still navigates back when the post-save re-prime fails', async () => {
    dependencies.loadHosts
      .mockResolvedValueOnce([HOST_FIXTURE])
      .mockRejectedValueOnce(new Error('boom'))
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Name', 'Home Desk')
    await pressSave(renderer)

    expect(dependencies.primeHosts).not.toHaveBeenCalled()
    expect(dependencies.back).toHaveBeenCalledTimes(1)

    act(() => renderer.unmount())
  })

  it('still navigates back and shows no error when the post-save reconnect rejects', async () => {
    dependencies.forceReconnectHost.mockRejectedValueOnce(new Error('connect failed'))
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Address', '192.168.1.20:6768')
    await pressSave(renderer)
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(dependencies.forceReconnectHost).toHaveBeenCalledWith('host-1')
    expect(dependencies.back).toHaveBeenCalledTimes(1)
    expect(findText(renderer, 'connect failed')).toBe(false)

    act(() => renderer.unmount())
  })

  it('ignores a second Save trigger while a save is already in flight', async () => {
    let resolveSave: () => void = () => {}
    dependencies.updateHostNameAndEndpoint.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveSave = resolve
        })
    )
    const renderer = await renderEditHostRoute()
    setFieldValue(renderer, 'Name', 'Home Desk')
    const button = findSaveButton(renderer)

    await act(async () => {
      button.props.onPress()
      button.props.onPress()
      await Promise.resolve()
    })

    expect(dependencies.updateHostNameAndEndpoint).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveSave()
      await Promise.resolve()
      await Promise.resolve()
    })

    act(() => renderer.unmount())
  })
})

describe('edit host load() error states', () => {
  beforeEach(() => {
    dependencies.hostId = 'host-1'
    dependencies.back.mockReset()
    dependencies.forceReconnectHost.mockReset().mockResolvedValue(undefined)
    dependencies.loadHosts.mockReset().mockResolvedValue([HOST_FIXTURE])
    dependencies.primeHosts.mockReset()
    dependencies.updateHostNameAndEndpoint.mockReset().mockResolvedValue(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows "Missing host." when hostId is absent', async () => {
    dependencies.hostId = undefined
    const renderer = await renderEditHostRoute()

    expect(findText(renderer, 'Missing host.')).toBe(true)
    expect(renderer.root.findAllByType('TextInput')).toHaveLength(0)

    act(() => renderer.unmount())
  })

  it('shows a not-saved message when the host is not in the loaded list', async () => {
    dependencies.loadHosts.mockReset().mockResolvedValue([])
    const renderer = await renderEditHostRoute()

    expect(findText(renderer, 'This host was removed from this phone.')).toBe(true)
    expect(renderer.root.findAllByType('TextInput')).toHaveLength(0)

    act(() => renderer.unmount())
  })

  it('surfaces the error message when loadHosts rejects', async () => {
    dependencies.loadHosts.mockReset().mockRejectedValue(new Error('storage unreadable'))
    const renderer = await renderEditHostRoute()

    expect(findText(renderer, 'storage unreadable')).toBe(true)
    expect(renderer.root.findAllByType('TextInput')).toHaveLength(0)

    act(() => renderer.unmount())
  })
})
