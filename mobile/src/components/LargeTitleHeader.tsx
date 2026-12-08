import { useState, type ComponentProps, type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue
} from 'react-native-reanimated'
import { ChevronLeft } from 'lucide-react-native'
import { GlassCircleButton } from '../theme/glass-circle-button'
import { insetGroupedStyles } from '../theme/inset-grouped-styles'
import { colors, spacing, typography } from '../theme/mobile-theme'

// Scroll distance over which the large title hands over to the compact one: about the large title's height.
const COLLAPSE_START = 24
const COLLAPSE_END = 52

/** The page's name as a large title. In a scroll view it scrolls away and the bar's compact title takes over. */
export function LargeTitle({ title }: { title: string }) {
  return (
    <Text style={insetGroupedStyles.largeTitle} numberOfLines={2} accessibilityRole="header">
      {title}
    </Text>
  )
}

/**
 * The bar above a settings-like page: a round glass Back button and, given `scrollY`, a compact title and a
 * hairline that fade in once the large title has scrolled away.
 */
export function LargeTitleNavBar({
  title,
  onBack,
  scrollY,
  trailing
}: {
  title: string
  onBack: () => void
  scrollY?: SharedValue<number>
  trailing?: ReactNode
}) {
  // The compact title becomes the page's heading for TalkBack only once it has taken over from the large one.
  const [isCollapsed, setCollapsed] = useState(false)
  useAnimatedReaction(
    () => (scrollY ? scrollY.value >= COLLAPSE_END : false),
    (next, previous) => {
      if (next !== previous) {
        runOnJS(setCollapsed)(next)
      }
    }
  )
  const collapsed = useAnimatedStyle(() => ({
    opacity: scrollY
      ? interpolate(scrollY.value, [COLLAPSE_START, COLLAPSE_END], [0, 1], Extrapolation.CLAMP)
      : 0
  }))
  return (
    <View style={[insetGroupedStyles.readable, insetGroupedStyles.navRow, styles.bar]}>
      {scrollY ? (
        <Animated.View style={[styles.compact, collapsed]} pointerEvents="none">
          <Text
            style={styles.compactTitle}
            numberOfLines={1}
            accessibilityRole="header"
            importantForAccessibility={isCollapsed ? 'yes' : 'no'}
            accessibilityElementsHidden={!isCollapsed}
          >
            {title}
          </Text>
        </Animated.View>
      ) : null}
      <GlassCircleButton onPress={onBack} accessibilityLabel="Back">
        <ChevronLeft size={22} color={colors.textPrimary} strokeWidth={2} />
      </GlassCircleButton>
      {trailing}
      {scrollY ? <Animated.View style={[styles.hairline, collapsed]} pointerEvents="none" /> : null}
    </View>
  )
}

/** A page that does not scroll: the bar, then the large title. */
export function LargeTitleHeader({
  title,
  onBack,
  trailing
}: {
  title: string
  onBack: () => void
  trailing?: ReactNode
}) {
  return (
    <View style={insetGroupedStyles.readable}>
      <LargeTitleNavBar title={title} onBack={onBack} trailing={trailing} />
      <LargeTitle title={title} />
    </View>
  )
}

/** A scroll view's offset, tracked on the UI thread for LargeTitleNavBar. */
export function useLargeTitleScroll() {
  const scrollY = useSharedValue(0)
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y
  })
  return { scrollY, onScroll }
}

type ScrollProps = Omit<
  ComponentProps<typeof Animated.ScrollView>,
  'onScroll' | 'scrollEventThrottle' | 'children'
>

/** A settings-like page: the bar stays, the large title scrolls with the content and collapses into the bar. */
export function LargeTitleScrollView({
  title,
  onBack,
  trailing,
  children,
  ...scrollProps
}: ScrollProps & {
  title: string
  onBack: () => void
  trailing?: ReactNode
  children?: ReactNode
}) {
  const { scrollY, onScroll } = useLargeTitleScroll()
  return (
    <>
      <LargeTitleNavBar title={title} onBack={onBack} scrollY={scrollY} trailing={trailing} />
      <Animated.ScrollView {...scrollProps} onScroll={onScroll} scrollEventThrottle={16}>
        <LargeTitle title={title} />
        {children}
      </Animated.ScrollView>
    </>
  )
}

const styles = StyleSheet.create({
  // Above the scroll view, so the hairline is not painted over by the content scrolling under it.
  bar: { zIndex: 1 },
  // Centred over the whole bar, under the Back button so it never takes its touches.
  compact: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 56
  },
  compactTitle: {
    fontSize: typography.headlineSize + 1,
    fontWeight: '600',
    color: colors.textPrimary
  },
  // Runs to the screen edges, just below the bar, where the scrolled content now passes.
  hairline: {
    position: 'absolute',
    left: -spacing.lg,
    right: -spacing.lg,
    bottom: -spacing.xs - 2,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator
  }
})
