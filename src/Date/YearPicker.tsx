import { memo, useCallback, useMemo, useRef, useState } from 'react'
import {
  FlatList,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import { Text, useTheme } from 'react-native-paper'

import StateLayer from '../shared/StateLayer'
import { sharedStyles } from '../shared/styles'
import TouchTarget from '../shared/TouchTarget'
import {
  isFocusVisible,
  range,
  scrollbarThumb,
  selectedState,
} from '../shared/utils'
import FocusRing from '../Time/FocusRing'
import { calendarControlHeight } from './CalendarHeader'
import { useMenuKeys } from './datePickerKeys'
import {
  currentCalendarMonth,
  defaultEndYear,
  defaultStartYear,
} from './dateUtils'
import SelectionMenuItem, { selectionMenuItemHeight } from './SelectionMenuItem'
import type { ValidRangeType } from './types'

type YearProps = {
  current: boolean
  disabled: boolean
  onPressYear: (newYear: number) => void
  selected: boolean
  year: number
}

const COLUMNS = 3
const MIN_TOUCH_TARGET = 48
const YEAR_HEIGHT = 36
const YEAR_ROW_GAP = 16
const ROW_HEIGHT = YEAR_HEIGHT + YEAR_ROW_GAP

const yearHitSlop = {
  bottom: (MIN_TOUCH_TARGET - YEAR_HEIGHT) / 2,
  top: (MIN_TOUCH_TARGET - YEAR_HEIGHT) / 2,
}

function YearPicker({
  embedded = false,
  endYear,
  onClose,
  onPressYear,
  selectedYear,
  selectingYear,
  startYear,
  validRange,
  variant = 'grid',
}: {
  embedded?: boolean
  endYear: number
  onClose: () => void
  onPressYear: (year: number) => void
  selectedYear: number | undefined
  selectingYear: boolean
  startYear: number
  validRange?: ValidRangeType
  variant?: 'grid' | 'menu'
}) {
  const theme = useTheme()

  const listReady = useRef({ laidOut: false, sized: false })
  const listRef = useRef<FlatList<number>>(null)
  const menuRef = useRef<ViewInstance>(null)
  const revealed = useRef(false)

  const columns = variant === 'grid' ? COLUMNS : 1
  const firstValidYear = validRange?.startDate?.getFullYear() ?? -Infinity
  const lastValidYear = validRange?.endDate?.getFullYear() ?? Infinity
  const resolvedStartYear = isNaN(startYear) ? defaultStartYear : startYear
  const rowHeight = variant === 'menu' ? selectionMenuItemHeight : ROW_HEIGHT

  const selectedIndex = useMemo(() => {
    if (!selectedYear) {
      return 0
    }
    return Math.max(0, selectedYear - resolvedStartYear)
  }, [resolvedStartYear, selectedYear])

  const todayYear = currentCalendarMonth().year

  const years = useMemo(
    () => range(resolvedStartYear, isNaN(endYear) ? defaultEndYear : endYear),
    [endYear, resolvedStartYear]
  )

  const rowCount = Math.max(Math.ceil(years.length / columns), 1)

  const initialScrollIndex = Math.min(
    Math.floor(selectedIndex / columns),
    rowCount - 1
  )

  const scrollIndex = Math.max(initialScrollIndex, 0)

  const [contentOffset] = useState(() => ({
    x: 0,
    y: scrollIndex * rowHeight,
  }))

  const getItemLayout = useCallback(
    (_: ArrayLike<number> | null | undefined, index: number) => ({
      index,
      length: rowHeight,
      offset: index * rowHeight,
    }),
    [rowHeight]
  )

  const keyExtractor = useCallback((item: number) => `${item}`, [])

  const renderItem = useCallback(
    ({ item }: { item: number }) => (
      <Year
        current={item === todayYear}
        disabled={item < firstValidYear || item > lastValidYear}
        menu={variant === 'menu'}
        onPressYear={onPressYear}
        selected={selectedYear === item}
        year={item}
      />
    ),
    [
      firstValidYear,
      lastValidYear,
      onPressYear,
      selectedYear,
      todayYear,
      variant,
    ]
  )

  const renderScrollComponent = useCallback((sProps: object) => {
    return <ScrollView {...sProps} />
  }, [])

  const revealYear = useCallback(() => {
    if (
      !listReady.current.laidOut ||
      !listReady.current.sized ||
      revealed.current
    ) {
      return
    }
    if (scrollIndex <= 0) {
      revealed.current = true
      return
    }
    if (!listRef.current) return
    revealed.current = true
    const scroll = () => {
      listRef.current?.scrollToIndex({ animated: false, index: scrollIndex })
    }
    scroll()
    requestAnimationFrame(scroll)
  }, [scrollIndex])

  const onListContentSizeChange = useCallback(
    (_width: number, height: number) => {
      if (height <= 0) return
      listReady.current.sized = true
      revealYear()
    },
    [revealYear]
  )

  const onListLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (event.nativeEvent.layout.height <= 0) return
      listReady.current.laidOut = true
      revealYear()
    },
    [revealYear]
  )

  useMenuKeys(menuRef, { columns, onClose })

  const list = (
    <FlatList<number>
      key={variant}
      ref={listRef}
      columnWrapperStyle={variant === 'grid' ? styles.row : undefined}
      contentOffset={contentOffset}
      data={years}
      getItemLayout={getItemLayout}
      initialScrollIndex={scrollIndex}
      keyExtractor={keyExtractor}
      numColumns={columns}
      onContentSizeChange={onListContentSizeChange}
      onLayout={onListLayout}
      removeClippedSubviews={false}
      renderItem={renderItem}
      renderScrollComponent={renderScrollComponent}
      style={[styles.list, scrollbarThumb(theme.colors.outline)]}
    />
  )

  if (embedded) {
    return (
      <View ref={menuRef} style={styles.list}>
        {list}
      </View>
    )
  }

  return (
    <View
      ref={menuRef}
      pointerEvents={selectingYear ? 'auto' : 'none'}
      style={[
        StyleSheet.absoluteFill,
        styles.root,
        { backgroundColor: theme.colors.surfaceContainerHigh },
        selectingYear ? sharedStyles.opacity1 : sharedStyles.opacity0,
      ]}
      testID="react-native-paper-dates-year-picker"
    >
      {list}
    </View>
  )
}

function GridYear({
  current,
  disabled,
  onPressYear,
  selected,
  year,
}: YearProps) {
  const theme = useTheme()

  const [hovered, setHovered] = useState(false)
  const [inputFocused, setInputFocused] = useState(false)
  const [pressed, setPressed] = useState(false)

  const color = selected
    ? theme.colors.onPrimary
    : current
      ? theme.colors.primary
      : theme.colors.onSurfaceVariant

  const label = String(year)
  const textFont = theme.fonts.bodyLarge

  return (
    <View style={[styles.cell, disabled ? styles.disabled : null]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        {...selectedState(selected, disabled)}
        {...(Platform.OS === 'web' ? { tabIndex: selected ? 0 : -1 } : null)}
        disabled={disabled}
        android_ripple={{ color: 'transparent' }}
        hitSlop={yearHitSlop}
        onBlur={() => setInputFocused(false)}
        onFocus={(event) => setInputFocused(isFocusVisible(event))}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onPress={() => onPressYear(year)}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={[styles.yearButton, sharedStyles.noOutline]}
      >
        <View
          style={[
            styles.yearInner,
            current && !selected ? { borderColor: theme.colors.primary } : null,
            selected ? { backgroundColor: theme.colors.primary } : null,
          ]}
        >
          <StateLayer
            color={
              selected
                ? theme.colors.onPrimary
                : current
                  ? theme.colors.primary
                  : theme.colors.onSurfaceVariant
            }
            focused={inputFocused}
            hovered={hovered}
            pressed={pressed}
          />
          <Text
            maxFontSizeMultiplier={1.5}
            selectable={false}
            style={[textFont, { color }]}
          >
            {year}
          </Text>
        </View>
        <TouchTarget vertical={yearHitSlop.top} />
        {inputFocused ? <FocusRing focused radius={18} /> : null}
      </Pressable>
    </View>
  )
}

function YearPure({ menu, ...props }: YearProps & { menu: boolean }) {
  if (menu) {
    return (
      <SelectionMenuItem
        disabled={props.disabled}
        label={String(props.year)}
        onPress={() => props.onPressYear(props.year)}
        selected={props.selected}
      />
    )
  }
  return <GridYear {...props} />
}

const styles = StyleSheet.create({
  cell: {
    alignItems: 'center',
    flex: 1,
    height: ROW_HEIGHT,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.38,
  },
  list: {
    flex: 1,
  },
  root: {
    flex: 1,
    top: calendarControlHeight,
    zIndex: 100,
  },
  row: {
    height: ROW_HEIGHT,
  },
  yearButton: {
    height: 36,
    width: 72,
  },
  yearInner: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 72,
  },
})

const Year = memo(YearPure)

export default memo(YearPicker)
