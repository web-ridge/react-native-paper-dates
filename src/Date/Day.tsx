import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type Role,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { formatDayLabel } from '../shared/intl'
import StateLayer from '../shared/StateLayer'
import { sharedStyles } from '../shared/styles'
import {
  isFocusVisible,
  type PaperTheme,
  selectedState,
  withAlpha,
} from '../shared/utils'
import FocusRing from '../Time/FocusRing'
import { getTranslation } from '../translations/utils'
import { dayCellSize, daySize } from './dateUtils'
import DayRange from './DayRange'
import type { DayContentPosition, DayContentRenderer } from './types'

export type DayRangeRole = 'end' | 'in-range' | 'start' | 'start-end'

const contentPositions = StyleSheet.create({
  'bottom': {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  'bottom-left': { alignItems: 'flex-start', justifyContent: 'flex-end' },
  'bottom-right': { alignItems: 'flex-end', justifyContent: 'flex-end' },
  'center': { alignItems: 'center', justifyContent: 'center' },
  'top': { alignItems: 'center', justifyContent: 'flex-start', paddingTop: 2 },
  'top-left': { alignItems: 'flex-start', justifyContent: 'flex-start' },
  'top-right': { alignItems: 'flex-end', justifyContent: 'flex-start' },
})

function dayAccessibilityLabel(
  locale: string | undefined,
  year: number,
  month: number,
  day: number,
  isToday: boolean,
  rangeRole?: DayRangeRole
) {
  const parts = [formatDayLabel(locale, year, month, day)]
  if (isToday) parts.push(getTranslation(locale, 'today', 'Today'))
  if (rangeRole === 'start' || rangeRole === 'start-end') {
    parts.push(getTranslation(locale, 'startDate', 'Start date'))
  }
  if (rangeRole === 'end' || rangeRole === 'start-end') {
    parts.push(getTranslation(locale, 'endDate', 'End date'))
  }
  if (rangeRole === 'in-range') {
    parts.push(getTranslation(locale, 'inRange', 'In selected range'))
  }
  return parts.join(', ')
}

const cellRole = Platform.OS === 'web' ? { role: 'gridcell' as Role } : null

export type FocusClaim = { preventScroll?: boolean } | undefined

function Day(props: {
  cellHeight?: number
  claimFocus?: () => FocusClaim
  day: number
  dayContent?: DayContentRenderer
  dayContentPosition?: DayContentPosition
  dayContentStyle?: StyleProp<ViewStyle>
  disabled: boolean
  focused?: boolean
  indicatorSize?: number
  inRange: boolean
  isTabStop?: boolean
  isToday: boolean
  leftCrop: boolean
  locale?: string
  month: number
  onFocusDay?: (date: Date | undefined) => void
  onPressDate: (date: Date) => void
  outside?: boolean
  primaryColor: string
  rangeRole?: DayRangeRole
  rightCrop: boolean
  selectColor: string
  selected: boolean
  textColorOnPrimary: string
  theme: PaperTheme
  year: number
}) {
  const [hovered, setHovered] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)
  const [pressed, setPressed] = useState(false)
  const pressableRef = useRef<ViewInstance>(null)

  const {
    cellHeight = dayCellSize,
    claimFocus,
    day,
    dayContent,
    dayContentPosition,
    dayContentStyle,
    disabled,
    focused,
    indicatorSize = daySize,
    inRange,
    isTabStop,
    isToday,
    leftCrop,
    locale,
    month,
    onFocusDay,
    onPressDate,
    outside,
    primaryColor,
    rangeRole,
    rightCrop,
    selectColor,
    selected,
    textColorOnPrimary,
    theme,
    year,
  } = props

  const accessibilityLabel = useMemo(
    () => dayAccessibilityLabel(locale, year, month, day, isToday, rangeRole),
    [day, isToday, locale, month, rangeRole, year]
  )

  useEffect(() => {
    if (!focused || Platform.OS !== 'web') return
    const claim = claimFocus ? claimFocus() : {}
    const node = pressableRef.current as unknown as HTMLElement | null
    if (claim) node?.focus?.(claim)
  }, [claimFocus, focused])

  const baseTextColor = selected
    ? textColorOnPrimary
    : inRange && !disabled
      ? theme.colors.onSecondaryContainer
      : theme.colors.onSurface

  const circle = Math.min(indicatorSize, cellHeight)
  const showFocus =
    !disabled && (inputFocused || (focused && Platform.OS !== 'web'))
  const showStateLayer = showFocus || (!disabled && (hovered || pressed))

  const stateLayerColor = selected
    ? theme.colors.onPrimary
    : isToday
      ? theme.colors.primary
      : inRange
        ? theme.colors.onPrimaryContainer
        : theme.colors.onSurfaceVariant

  const stateSize = Math.min(daySize, circle)
  const stateOffset = (circle - stateSize) / 2

  const textColor =
    isToday && !selected && !disabled ? theme.colors.primary : baseTextColor

  const textFont = theme.fonts.bodyLarge
  const verticalSlop = Math.max(0, (dayCellSize - cellHeight) / 2)

  const onPress = useCallback(() => {
    onPressDate(new Date(year, month, day))
  }, [day, month, onPressDate, year])

  return (
    <View {...cellRole} style={styles.root}>
      <DayRange
        inRange={inRange}
        leftCrop={leftCrop}
        rightCrop={rightCrop}
        selectColor={selectColor}
      />
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        {...selectedState(selected, disabled)}
        {...(Platform.OS === 'web' && isToday
          ? { 'aria-current': 'date' as const }
          : null)}
        disabled={disabled}
        {...(verticalSlop
          ? { hitSlop: { bottom: verticalSlop, top: verticalSlop } }
          : null)}
        {...(Platform.OS === 'web' ? { tabIndex: isTabStop ? 0 : -1 } : null)}
        onBlur={() => {
          setInputFocused(false)
          onFocusDay?.(undefined)
        }}
        onFocus={(event) => {
          setInputFocused(isFocusVisible(event))
          onFocusDay?.(new Date(year, month, day))
        }}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onPress={disabled ? undefined : onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        ref={pressableRef}
        style={[
          styles.button,
          sharedStyles.noOutline,
          cellHeight === dayCellSize ? null : { height: cellHeight },
        ]}
        testID={`react-native-paper-dates-day-${year}-${month}-${day}`}
      >
        <View
          style={[
            styles.day,
            circle === daySize
              ? null
              : {
                  borderRadius: circle / 2,
                  height: circle,
                  width: circle,
                },
            isToday && !selected ? { borderColor: theme.colors.primary } : null,
            selected
              ? {
                  backgroundColor: disabled
                    ? withAlpha(primaryColor, 0.38)
                    : primaryColor,
                }
              : null,
          ]}
        >
          {showStateLayer ? (
            <View
              pointerEvents="none"
              style={[
                styles.stateLayer,
                {
                  borderRadius: stateSize / 2,
                  height: stateSize,
                  left: stateOffset,
                  top: stateOffset,
                  width: stateSize,
                },
              ]}
            >
              <StateLayer
                color={stateLayerColor}
                focused={showFocus}
                hovered={!disabled && hovered}
                pressed={!disabled && pressed}
              />
            </View>
          ) : null}
          <Text
            maxFontSizeMultiplier={1.5}
            selectable={false}
            style={[
              {
                color:
                  selected && disabled
                    ? withAlpha(textColorOnPrimary, 0.38)
                    : textColor,
              },
              textFont,
              selected
                ? null
                : disabled
                  ? styles.muted
                  : outside
                    ? styles.outside
                    : null,
            ]}
          >
            {day}
          </Text>
        </View>
        {showFocus ? (
          <View
            pointerEvents="none"
            style={[
              styles.indicator,
              circle === daySize ? null : { height: circle, width: circle },
            ]}
          >
            <FocusRing
              color={theme.colors.secondary}
              focused
              radius={circle / 2}
            />
          </View>
        ) : null}
        {dayContent ? (
          <View
            pointerEvents="none"
            style={[
              styles.content,
              circle === daySize ? null : { height: circle, width: circle },
              contentPositions[dayContentPosition || 'bottom'],
              dayContentStyle,
            ]}
          >
            {dayContent({
              date: new Date(year, month, day),
              day,
              disabled,
              isToday,
              month,
              selected,
              year,
            })}
          </View>
        ) : null}
      </Pressable>
    </View>
  )
}

function EmptyDayPure() {
  return <View {...cellRole} style={styles.empty} />
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    height: dayCellSize,
    justifyContent: 'center',
    width: dayCellSize,
  },
  content: {
    height: daySize,
    position: 'absolute',
    width: daySize,
  },
  day: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: daySize / 2,
    borderWidth: 1,
    height: daySize,
    justifyContent: 'center',
    overflow: 'hidden',
    width: daySize,
  },
  empty: {
    flex: 1,
    flexBasis: 0,
  },
  indicator: {
    height: daySize,
    position: 'absolute',
    width: daySize,
  },
  muted: {
    opacity: 0.38,
  },
  outside: {
    opacity: 0.7,
  },
  root: {
    alignItems: 'center',
    flex: 1,
    flexBasis: 0,
    justifyContent: 'center',
    position: 'relative',
  },
  stateLayer: {
    overflow: 'hidden',
    position: 'absolute',
  },
})

export const EmptyDay = memo(EmptyDayPure)

export default memo(Day)
