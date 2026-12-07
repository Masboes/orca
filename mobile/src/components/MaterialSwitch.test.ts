import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native', () => ({
  I18nManager: { isRTL: false },
  Pressable: 'Pressable',
  StyleSheet: { create: <T>(styles: T) => styles }
}))
vi.mock('react-native-reanimated', () => ({
  default: { View: 'Animated.View' },
  interpolateColor: vi.fn(),
  useAnimatedStyle: vi.fn(),
  useSharedValue: vi.fn(),
  withSpring: vi.fn()
}))

const { switchValueAfterPress } = await import('./MaterialSwitch')

describe('switchValueAfterPress', () => {
  it('toggles on a tap, including one with a little drift', () => {
    expect(switchValueAfterPress(false, 0)).toBe(true)
    expect(switchValueAfterPress(true, 0)).toBe(false)
    expect(switchValueAfterPress(true, 8)).toBe(false)
  })

  it('sets the side a drag moves toward, never flipping a drag toward the current side', () => {
    expect(switchValueAfterPress(false, 30)).toBe(true)
    expect(switchValueAfterPress(true, 30)).toBe(true)
    expect(switchValueAfterPress(true, -30)).toBe(false)
    expect(switchValueAfterPress(false, -30)).toBe(false)
  })
})
