import { memo, useCallback, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Icon, Text, TouchableRipple, useTheme } from 'react-native-paper'

import { formatMonth } from '../shared/intl'
import { useIsRtl } from '../shared/rtl'
import { sharedStyles } from '../shared/styles'
import { useTextColorOnPrimary } from '../shared/utils'
import { calendarArrowSize, calendarControlInset } from './CalendarHeader'
import {
  calendarDateKey,
  calendarDayKey,
  calendarKeySet,
  calendarOrdinal,
  currentCalendarDay,
  currentCalendarMonth,
  dateOrdinal,
  dayCellSize,
  getDaysInMonth,
  getFirstDayOfMonth,
  getRealIndex,
  maxWeekRows,
  resolveCalendarDay,
  shiftMonth,
  showWeekDay,
} from './dateUtils'
import Day, { EmptyDay, type FocusClaim } from './Day'
import { useRangeChecker } from './inputFormat'
import {
  getMonthHeight,
  horizontalWeekHeight,
  monthHeaderHeight,
  monthHeaderSingleMarginBottom,
  monthSubheadPaddingBottom,
  monthSubheadPaddingTop,
  monthWeekCount,
} from './monthLayout'
import { dayMarks, rangeBounds } from './selection'
import type {
  CalendarDate,
  CalendarDates,
  CalendarMode,
  DayContentPosition,
  DayContentRenderer,
  DisableWeekDaysType,
  ModeType,
  ValidRangeType,
} from './types'
import { alignTextToFirstWeekday } from './weekdayColumns'

interface BaseMonthProps {
  claimFocus?: () => FocusClaim
  date?: CalendarDate
  dates?: CalendarDates
  dayContent?: DayContentRenderer
  dayContentPosition?: DayContentPosition
  dayContentStyle?: StyleProp<ViewStyle>
  disableWeekDays?: DisableWeekDaysType
  endDate?: CalendarDate
  endYear?: number
  fallbackTabStop?: boolean
  focusedDate?: CalendarDate
  hideHeader?: boolean
  index: number
  indicatorSize?: number
  locale: string | undefined
  menuOpen: boolean
  mode: ModeType
  onFocusDay?: (date: Date | undefined) => void
  onNavigateToDate?: (date: Date) => void
  onPressDate: (date: Date) => void
  onPressYear: (year: number) => void
  primaryColor: string
  roundness: number
  scrollMode: 'horizontal' | 'vertical'
  selectColor: string
  showOutsideDays?: boolean
  startDate?: CalendarDate
  startWeekOnMonday: boolean
  startYear?: number
  validRange?: ValidRangeType
}

type MonthDayProps = CalendarMode &
  Omit<BaseMonthProps, 'onPressYear' | 'roundness'> & {
    month: number
    year: number
  }

const hiddenOnWeb =
  Platform.OS === 'web'
    ? ({ visibility: 'hidden' } as unknown as ViewStyle)
    : null

const menuButtonHeight = 40
const menuButtonHitSlop = {
  bottom: (dayCellSize - menuButtonHeight) / 2,
  top: (dayCellSize - menuButtonHeight) / 2,
}
const menuButtonInset = 8

function Month(props: BaseMonthProps & CalendarMode) {
  const theme = useTheme()

  const current = currentCalendarMonth()

  const {
    claimFocus,
    date,
    dates,
    dayContent,
    dayContentPosition,
    dayContentStyle,
    disableWeekDays,
    endDate,
    endYear,
    fallbackTabStop,
    focusedDate,
    hideHeader,
    index,
    indicatorSize,
    locale,
    menuOpen,
    mode,
    onFocusDay,
    onNavigateToDate,
    onPressDate,
    onPressYear,
    primaryColor,
    roundness,
    scrollMode,
    selectColor,
    showOutsideDays,
    startDate,
    startWeekOnMonday,
    startYear,
    validRange,
  } = props

  const iconColor = theme.colors.onSurfaceVariant
  const iconSource = menuOpen ? 'menu-up' : 'menu-down'
  const isHorizontal = scrollMode === 'horizontal'
  const realIndex = getRealIndex(index, startYear, endYear)
  const rtl = useIsRtl()
  const { month, year } = shiftMonth(current.year, current.month, realIndex)
  const monthName = formatMonth(locale, month)
  const textFont = theme.fonts.labelLarge

  return (
    <View
      style={
        hideHeader
          ? undefined
          : isHorizontal
            ? sharedStyles.hug
            : {
                height: getMonthHeight(
                  scrollMode,
                  index,
                  startWeekOnMonday,
                  startYear,
                  endYear
                ),
              }
      }
    >
      {hideHeader ? null : (
        <View
          style={[
            styles.monthHeader,
            isHorizontal
              ? {
                  height: calendarArrowSize,
                  marginBottom: monthHeaderSingleMarginBottom,
                  marginTop: calendarControlInset,
                }
              : {
                  paddingBottom: monthSubheadPaddingBottom,
                  paddingTop: monthSubheadPaddingTop,
                },
          ]}
        >
          <TouchableRipple
            accessibilityLabel={`${monthName} ${year}`}
            accessibilityRole="button"
            aria-expanded={isHorizontal ? menuOpen : undefined}
            disabled={!isHorizontal}
            hitSlop={isHorizontal ? menuButtonHitSlop : undefined}
            onPress={isHorizontal ? () => onPressYear(year) : undefined}
            style={[
              styles.yearButton,
              isHorizontal ? styles.yearButtonMenu : styles.subhead,
              {
                borderRadius: roundness,
                paddingStart: menuButtonInset,
              },
              alignTextToFirstWeekday(rtl, disableWeekDays, menuButtonInset),
            ]}
          >
            <View
              style={[
                styles.yearButtonInner,
                {
                  borderRadius: roundness,
                },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.5}
                numberOfLines={1}
                selectable={false}
                style={[
                  {
                    ...textFont,
                    color: theme.colors.onSurfaceVariant,
                  },
                ]}
              >
                {monthName} {year}
              </Text>
              {isHorizontal ? (
                <View style={styles.iconWrapper}>
                  <Icon color={iconColor} size={18} source={iconSource} />
                </View>
              ) : null}
            </View>
          </TouchableRipple>
        </View>
      )}
      <MonthGrid
        claimFocus={claimFocus}
        date={date}
        dates={dates}
        dayContent={dayContent}
        dayContentPosition={dayContentPosition}
        dayContentStyle={dayContentStyle}
        disableWeekDays={disableWeekDays}
        endDate={endDate}
        endYear={endYear}
        fallbackTabStop={fallbackTabStop}
        focusedDate={focusedDate}
        hideHeader={hideHeader}
        index={index}
        indicatorSize={indicatorSize}
        locale={locale}
        menuOpen={menuOpen}
        mode={mode}
        month={month}
        onFocusDay={onFocusDay}
        onNavigateToDate={onNavigateToDate}
        onPressDate={onPressDate}
        primaryColor={primaryColor}
        scrollMode={scrollMode}
        selectColor={selectColor}
        showOutsideDays={showOutsideDays}
        startDate={startDate}
        startWeekOnMonday={startWeekOnMonday}
        startYear={startYear}
        validRange={validRange}
        year={year}
      />
    </View>
  )
}

function MonthDays({
  claimFocus,
  date,
  dates,
  dayContent,
  dayContentPosition,
  dayContentStyle,
  disableWeekDays,
  endDate,
  endYear,
  fallbackTabStop = true,
  focusedDate,
  hideHeader,
  index,
  indicatorSize,
  locale,
  menuOpen,
  mode,
  month,
  onFocusDay,
  onNavigateToDate,
  onPressDate,
  primaryColor,
  scrollMode,
  selectColor,
  showOutsideDays,
  startDate,
  startWeekOnMonday,
  startYear,
  validRange,
  year,
}: MonthDayProps) {
  const { disabledKeys, validEnd, validStart } = useRangeChecker(validRange)
  const textColorOnPrimary = useTextColorOnPrimary()
  const theme = useTheme()

  const [daysHeight, setDaysHeight] = useState(0)

  const dayOfWeek = getFirstDayOfMonth({ month, startWeekOnMonday, year })
  const daysInMonth = getDaysInMonth({ month, year })
  const isHorizontal = scrollMode === 'horizontal'
  const range = mode === 'range' ? rangeBounds(startDate, endDate) : undefined
  const renderOutsideDays = showOutsideDays ?? isHorizontal

  const selectedKeys = calendarKeySet(dates)

  const today = currentCalendarDay()
  const todayDay = today.day
  const todayMonth = today.month
  const todayYear = today.year
  const validEndOrdinal = validEnd ? dateOrdinal(validEnd) : undefined
  const validStartOrdinal = validStart ? dateOrdinal(validStart) : undefined
  const weeks = []

  const isDisabled = (cellYear: number, cellMonth: number, cellDay: number) => {
    const ordinal = calendarOrdinal(cellYear, cellMonth, cellDay)
    return (
      disabledKeys.has(calendarDayKey(cellYear, cellMonth, cellDay)) ||
      (validStartOrdinal !== undefined && ordinal < validStartOrdinal) ||
      (validEndOrdinal !== undefined && ordinal > validEndOrdinal)
    )
  }

  const enabledKeys = Array.from(
    { length: daysInMonth },
    (_, offset) => offset + 1
  )
    .filter(
      (day) =>
        showWeekDay((day + dayOfWeek - 1) % 7, disableWeekDays) &&
        !isDisabled(year, month, day)
    )
    .map((day) => calendarDayKey(year, month, day))
  const preferredKeys = [focusedDate, date, startDate, ...(dates ?? [])].map(
    (preferred) => preferred && calendarDateKey(preferred)
  )
  preferredKeys.push(calendarDayKey(todayYear, todayMonth, todayDay))
  const tabStopKey =
    preferredKeys.find((key) => key && enabledKeys.includes(key)) ??
    (fallbackTabStop ? enabledKeys[0] : undefined)

  const weeksInMonth = isHorizontal
    ? maxWeekRows
    : Math.max(monthWeekCount(index, startWeekOnMonday, startYear, endYear), 1)

  const naturalDaysHeight = weeksInMonth * dayCellSize
  const rowHeight = isHorizontal
    ? horizontalWeekHeight(daysHeight)
    : dayCellSize

  const onDayPress = useCallback(
    (pressed: Date) => {
      onPressDate(pressed)
      if (pressed.getFullYear() !== year || pressed.getMonth() !== month) {
        onNavigateToDate?.(pressed)
      }
    },
    [month, onNavigateToDate, onPressDate, year]
  )

  const onDaysLayout = useCallback((event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout.height
    setDaysHeight((current) =>
      Math.abs(current - next) < 0.5 ? current : next
    )
  }, [])

  for (let weekGrid = 0; weekGrid < weeksInMonth; weekGrid += 1) {
    const cells = []
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      if (!showWeekDay(dayIndex, disableWeekDays)) continue
      const dayOfMonth = weekGrid * 7 + dayIndex - dayOfWeek + 1
      const outside = dayOfMonth < 1 || dayOfMonth > daysInMonth
      if (outside && !renderOutsideDays) {
        cells.push(<EmptyDay key={dayIndex} />)
        continue
      }
      const resolved = outside
        ? resolveCalendarDay(year, month, dayOfMonth)
        : undefined
      const cellDay = resolved?.day ?? dayOfMonth
      const cellMonth = resolved?.month ?? month
      const cellYear = resolved?.year ?? year
      const disabled = isDisabled(cellYear, cellMonth, cellDay)
      const marks = dayMarks({
        cellDay,
        cellMonth,
        cellYear,
        date,
        dayIndex,
        dayOfMonth,
        daysInMonth,
        endDate,
        mode,
        month,
        range,
        selectedKeys,
        startDate,
        year,
      })
      cells.push(
        <Day
          cellHeight={isHorizontal ? rowHeight : undefined}
          claimFocus={claimFocus}
          day={cellDay}
          dayContent={dayContent}
          dayContentPosition={dayContentPosition}
          dayContentStyle={dayContentStyle}
          disabled={disabled}
          focused={
            !!focusedDate &&
            focusedDate.getFullYear() === cellYear &&
            focusedDate.getMonth() === cellMonth &&
            focusedDate.getDate() === cellDay
          }
          indicatorSize={indicatorSize}
          inRange={marks.inRange}
          isTabStop={
            calendarDayKey(cellYear, cellMonth, cellDay) === tabStopKey
          }
          isToday={
            cellYear === todayYear &&
            cellMonth === todayMonth &&
            cellDay === todayDay
          }
          key={dayIndex}
          leftCrop={marks.leftCrop}
          locale={locale}
          month={cellMonth}
          onFocusDay={onFocusDay}
          onPressDate={onDayPress}
          outside={outside}
          primaryColor={primaryColor}
          rangeRole={marks.rangeRole}
          rightCrop={marks.rightCrop}
          selectColor={selectColor}
          selected={marks.selected}
          textColorOnPrimary={textColorOnPrimary}
          theme={theme}
          year={cellYear}
        />
      )
    }
    weeks.push(
      <View key={weekGrid} role="row" style={styles.week}>
        {cells}
      </View>
    )
  }

  return (
    <View
      accessibilityRole={hideHeader ? undefined : 'grid'}
      onLayout={isHorizontal ? onDaysLayout : undefined}
      role={hideHeader ? undefined : 'grid'}
      style={
        isHorizontal
          ? [
              styles.days,
              menuOpen ? hiddenOnWeb : null,
              {
                flexBasis: naturalDaysHeight,
                maxHeight: naturalDaysHeight,
              },
            ]
          : undefined
      }
      testID={
        isHorizontal ? 'react-native-paper-dates-month-days-scroll' : undefined
      }
    >
      {weeks}
    </View>
  )
}

const styles = StyleSheet.create({
  days: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  },
  iconWrapper: {
    padding: 8,
  },
  monthHeader: {
    height: monthHeaderHeight,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  subhead: {
    height: 20,
  },
  week: {
    flexDirection: 'row',
    height: dayCellSize,
  },
  yearButton: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  yearButtonInner: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  yearButtonMenu: {
    height: menuButtonHeight,
  },
})

const MonthGrid = memo(MonthDays)

export default memo(Month)
