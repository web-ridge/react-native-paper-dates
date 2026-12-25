import { memo, useState } from 'react'
import { Platform, Pressable, StyleSheet, View } from 'react-native'
import { Icon, Text, useTheme } from 'react-native-paper'

import StateLayer from '../shared/StateLayer'
import { sharedStyles } from '../shared/styles'
import { isFocusVisible, selectedState } from '../shared/utils'
import { focusRingThickness } from '../Time/timeUtils'

export const selectionMenuItemHeight = 48

function SelectionMenuItem({
  disabled = false,
  label,
  onPress,
  selected,
}: {
  disabled?: boolean
  label: string
  onPress: () => void
  selected: boolean
}) {
  const theme = useTheme()
  const [focused, setFocused] = useState(false)
  const [focusVisible, setFocusVisible] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const engaged = focused || hovered || pressed

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      {...selectedState(selected, disabled)}
      {...(Platform.OS === 'web' ? { tabIndex: selected ? 0 : -1 } : null)}
      disabled={disabled}
      onBlur={() => {
        setFocused(false)
        setFocusVisible(false)
      }}
      onFocus={(event) => {
        setFocused(true)
        setFocusVisible(isFocusVisible(event))
      }}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={sharedStyles.noOutline}
    >
      <View
        style={[
          styles.item,
          disabled ? styles.disabled : null,
          selected ? { backgroundColor: theme.colors.surfaceVariant } : null,
        ]}
      >
        <StateLayer
          color={theme.colors.onSurface}
          focused={focused}
          hovered={hovered}
          pressed={pressed}
        />
        {focusVisible && Platform.OS === 'web' ? (
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                borderColor: theme.colors.secondary,
                borderWidth: focusRingThickness,
              },
            ]}
          />
        ) : null}
        <View style={styles.check}>
          {selected ? (
            <Icon
              color={
                engaged ? theme.colors.onSurfaceVariant : theme.colors.onSurface
              }
              size={24}
              source="check"
            />
          ) : null}
        </View>
        <Text
          maxFontSizeMultiplier={1.5}
          selectable={false}
          style={{ color: theme.colors.onSurface }}
          variant="bodyLarge"
        >
          {label}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  check: {
    width: 24,
  },
  disabled: {
    opacity: 0.38,
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    minHeight: selectionMenuItemHeight,
    overflow: 'hidden',
    paddingHorizontal: 16,
    width: '100%',
  },
})

export default memo(SelectionMenuItem)
