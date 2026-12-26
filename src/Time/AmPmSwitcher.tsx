import { type Ref, useContext, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  Platform,
  Pressable,
  type PressableProps,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import { Text, useTheme } from 'react-native-paper'

import { DisplayModeContext } from '../contexts/DisplayModeContext'
import { TimePickerPlacementContext } from '../contexts/TimePickerPlacementContext'
import StateLayer from '../shared/StateLayer'
import { sharedStyles } from '../shared/styles'
import TouchTarget from '../shared/TouchTarget'
import { getTranslation } from '../translations/utils'
import FocusRing from './FocusRing'
import {
  inputTypes,
  type PossibleInputTypes,
  timeSelectorWidth,
  timeSeparatorWidth,
  useSwitchColors,
} from './timeUtils'

const compactPeriodButtonSize = 40
const horizontalPeriodHeight = 40
const minTouchTarget = 48
const compactHitSlop = (minTouchTarget - compactPeriodButtonSize) / 2
const periodButtonSize = 56
const periodSelectorRoundRadius = 9999

export default function AmPmSwitcher({
  direction = 'vertical',
  disabled,
  error,
  hours,
  inputType,
  locale,
  onChange,
}: {
  direction?: 'vertical' | 'horizontal'
  disabled?: boolean
  error?: boolean
  hours: number
  inputType: PossibleInputTypes
  locale?: string
  onChange: (newHours: number) => void
}) {
  const { mode, setMode } = useContext(DisplayModeContext)
  const placement = useContext(TimePickerPlacementContext)
  const theme = useTheme()

  const amRef = useRef<ViewInstance>(null)
  const pmRef = useRef<ViewInstance>(null)

  const isAM = mode === 'AM'
  const isHorizontal = direction === 'horizontal'

  const compact =
    !isHorizontal && inputType === inputTypes.scroll && placement === 'inline'

  const buttonSize = compact ? compactPeriodButtonSize : periodButtonSize

  const hitSlop = isHorizontal
    ? { bottom: compactHitSlop, top: compactHitSlop }
    : compact
      ? compactHitSlop
      : undefined

  const selectedRadius =
    isHorizontal || compact
      ? theme.shapes.corner.medium
      : theme.shapes.corner.large

  const select = (next: 'AM' | 'PM') => {
    if (disabled || next === mode) return
    setMode(next)
    const nextHours = next === 'AM' ? hours - 12 : hours + 12
    if (nextHours >= 0 && nextHours <= 24) onChange(nextHours)
  }

  const onKeyDown = (event: KeyDownEvent) => {
    if (disabled || !event.nativeEvent.key.startsWith('Arrow')) return
    event.preventDefault()
    select(isAM ? 'PM' : 'AM')
    const next = isAM ? pmRef : amRef
    next.current?.focus()
  }

  return (
    <View
      accessibilityRole="radiogroup"
      onKeyDown={Platform.OS === 'web' ? onKeyDown : undefined}
      role="radiogroup"
      style={isHorizontal ? styles.rootHorizontal : styles.rootVertical}
    >
      <SwitchButton
        disabled={disabled}
        error={error}
        height={isHorizontal ? horizontalPeriodHeight : buttonSize}
        hitSlop={hitSlop}
        label={getTranslation(locale, 'am', 'AM')}
        onPress={() => select('AM')}
        pressableRef={amRef}
        radius={isAM ? selectedRadius : periodSelectorRoundRadius}
        selected={isAM}
        width={isHorizontal ? timeSelectorWidth : buttonSize}
      />
      <SwitchButton
        disabled={disabled}
        error={error}
        height={isHorizontal ? horizontalPeriodHeight : buttonSize}
        hitSlop={hitSlop}
        label={getTranslation(locale, 'pm', 'PM')}
        onPress={() => select('PM')}
        pressableRef={pmRef}
        radius={isAM ? periodSelectorRoundRadius : selectedRadius}
        selected={!isAM}
        width={isHorizontal ? timeSelectorWidth : buttonSize}
      />
    </View>
  )
}

function SwitchButton({
  disabled,
  error,
  height,
  hitSlop,
  label,
  onPress,
  pressableRef,
  radius,
  selected,
  width,
}: {
  disabled?: boolean
  error?: boolean
  height: number
  hitSlop?: PressableProps['hitSlop']
  label: string
  onPress: (() => void) | undefined
  pressableRef: Ref<ViewInstance>
  radius: number
  selected: boolean
  width?: number
}) {
  const { backgroundColor, borderColor, color } = useSwitchColors(
    selected,
    error,
    disabled
  )

  const theme = useTheme()

  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)

  const buttonStyle = [
    styles.button,
    sharedStyles.noOutline,
    width === undefined ? styles.buttonFill : null,
    {
      backgroundColor,
      borderRadius: radius,
      height,
      width,
      ...(error ? { borderColor, borderWidth: 1 } : null),
    },
  ]

  const frameStyle = width === undefined ? styles.frameFill : { height, width }

  const textFont = selected
    ? theme.fonts.titleMediumEmphasized
    : theme.fonts.titleMedium

  const labelStyle = {
    ...textFont,
    color,
  }

  return (
    <View style={frameStyle}>
      <FocusRing focused={focused && !disabled} radius={radius} />
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="radio"
        {...(Platform.OS === 'web' ? { tabIndex: selected ? 0 : -1 } : null)}
        accessibilityState={{
          disabled: disabled || undefined,
          selected: Platform.OS === 'web' ? undefined : selected,
        }}
        aria-checked={selected}
        aria-invalid={error || undefined}
        disabled={disabled}
        hitSlop={hitSlop}
        onBlur={() => setFocused(false)}
        onFocus={() => {
          if (!disabled) setFocused(true)
        }}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onPress={onPress}
        onPressIn={() => {
          if (!disabled) setPressed(true)
        }}
        onPressOut={() => setPressed(false)}
        ref={pressableRef}
        role="radio"
        style={buttonStyle}
      >
        <TouchTarget
          horizontal={
            (width ?? minTouchTarget) < minTouchTarget ? compactHitSlop : 0
          }
          vertical={height < minTouchTarget ? compactHitSlop : 0}
        />
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            sharedStyles.overflowHidden,
            { borderRadius: radius },
          ]}
        >
          <StateLayer
            color={
              selected
                ? theme.colors.onPrimaryContainer
                : theme.colors.onSurface
            }
            focused={!disabled && focused}
            hovered={!disabled && hovered}
            pressed={!disabled && pressed}
          />
        </View>
        <Text maxFontSizeMultiplier={1.5} selectable={false} style={labelStyle}>
          {label}
        </Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonFill: {
    flex: 1,
  },
  frameFill: {
    flex: 1,
  },
  rootHorizontal: {
    flexDirection: 'row',
    gap: timeSeparatorWidth,
    height: horizontalPeriodHeight,
    width: timeSelectorWidth * 2 + timeSeparatorWidth,
  },
  rootVertical: {
    gap: 8,
  },
})
