import { type ReactNode, useState } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { Text, useTheme } from 'react-native-paper'

import { isFocusVisible } from './utils'

export default function ShortcutTip({
  align,
  children,
  hint,
  label,
}: {
  align: 'end' | 'start'
  children: ReactNode
  hint: string
  label: string
}) {
  const theme = useTheme()
  const [visible, setVisible] = useState(false)

  if (Platform.OS !== 'web') return <>{children}</>

  return (
    <View
      onBlur={() => setVisible(false)}
      onFocus={(event) => setVisible(isFocusVisible(event))}
      style={visible ? styles.raised : styles.root}
    >
      {children}
      {visible ? (
        <View
          aria-hidden
          pointerEvents="none"
          style={[
            styles.tip,
            align === 'end' ? styles.tipEnd : styles.tipStart,
            { backgroundColor: theme.colors.inverseSurface },
          ]}
        >
          <Text
            maxFontSizeMultiplier={1.5}
            numberOfLines={1}
            style={{ color: theme.colors.inverseOnSurface }}
            variant="bodySmall"
          >
            {`${label} (${hint})`}
          </Text>
        </View>
      ) : null}
    </View>
  )
}

export function shortcutAttrs(label: string, hint: string) {
  return Platform.OS === 'web'
    ? { accessibilityHint: hint, title: `${label} (${hint})` }
    : { accessibilityHint: hint }
}

const styles = StyleSheet.create({
  raised: {
    flexShrink: 1,
    minWidth: 0,
    zIndex: 1,
  },
  root: {
    flexShrink: 1,
    minWidth: 0,
  },
  tip: {
    borderRadius: 4,
    justifyContent: 'center',
    marginTop: 8,
    minHeight: 24,
    paddingHorizontal: 8,
    position: 'absolute',
    top: '100%',
    width: 'max-content' as 'auto',
  },
  tipEnd: {
    end: 0,
  },
  tipStart: {
    start: 0,
  },
})
