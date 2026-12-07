import { useState, type ReactNode } from 'react'
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors } from '../theme/mobile-theme'

const FADE_WIDTH = 28

/**
 * The toolbar's horizontal key scroller. While more keys sit past the capsule's round end they
 * fade out under it; when everything fits (or the end is reached) nothing is dimmed.
 */
export function ToolbarKeyScroll({
  style,
  contentContainerStyle,
  children
}: {
  style: StyleProp<ViewStyle>
  contentContainerStyle: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const [viewport, setViewport] = useState(0)
  const [content, setContent] = useState(0)
  const [offset, setOffset] = useState(0)
  const moreToRight = content - viewport - offset > 1
  return (
    <>
      <ScrollView
        style={style}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={contentContainerStyle}
        // Why: default tap handling makes the first accessory-key tap dismiss the keyboard and get swallowed (#5106).
        keyboardShouldPersistTaps="always"
        onLayout={(e) => setViewport(e.nativeEvent.layout.width)}
        onContentSizeChange={(width) => setContent(width)}
        onScroll={(e) => {
          const x = e.nativeEvent.contentOffset.x
          const near = content - viewport - x <= 1
          // Only re-render when the fade should flip, not on every frame.
          if (near === moreToRight) {
            setOffset(x)
          }
        }}
        scrollEventThrottle={32}
      >
        {children}
      </ScrollView>
      {moreToRight ? (
        <LinearGradient
          pointerEvents="none"
          style={styles.fade}
          colors={[colors.glassFillClear, colors.glassFill]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
        />
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', top: 0, bottom: 0, right: 0, width: FADE_WIDTH }
})
