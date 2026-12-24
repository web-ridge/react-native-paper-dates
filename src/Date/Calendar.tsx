import { memo, type ReactNode, useCallback, useEffect, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { useTheme } from 'react-native-paper'

import { sharedStyles } from '../shared/styles'
import { themeColor, useLatest } from '../shared/utils'
import CalendarHeader from './CalendarHeader'
import {
  addMonths,
  defaultEndYear,
  defaultStartYear,
  getDaysInMonth,
  getInitialIndex,
  monthFromIndex,
  moveEnabledCalendarDay,
} from './dateUtils'
import Month from './Month'
import MonthCalendar, { type MonthCalendarNav } from './MonthCalendar'
import MonthMenu from './MonthMenu'
import { monthSelectionProps, pressDate, type PressedDate } from './selection'
import Swiper from './Swiper'
import type {
  CalendarDate,
  CalendarDates,
  DayContentPosition,
  DayContentRenderer,
  DisableWeekDaysType,
  ModeType,
  MultiCalendarMode,
  MultiChange,
  MultiConfirm,
  RangeCalendarMode,
  RangeChange,
  ScrollModeType,
  SingleCalendarMode,
  SingleChange,
  ValidRangeType,
} from './types'
import YearPicker from './YearPicker'

export type BaseCalendarProps = {
  children?: (navigation: MonthCalendarNav) => ReactNode
  date?: CalendarDate
  dateMode?: 'start' | 'end'
  dates?: CalendarDates
  dayContent?: DayContentRenderer
  dayContentPosition?: DayContentPosition
  dayContentStyle?: StyleProp<ViewStyle>
  disableWeekDays?: DisableWeekDaysType
  endDate?: CalendarDate
  endYear?: number
  fill?: boolean
  initialLayout?: { height: number; width: number }
  keyboardEnabled?: boolean
  locale: string
  onKeyboardConfirm?: () => void
  onMonthConfirm?: SingleChange
  onSelectingYearChange?: (selectingYear: boolean) => void
  singleMonth?: boolean
  startDate?: CalendarDate
  startWeekOnMonday?: boolean
  startYear?: number
  validRange?: ValidRangeType
}

type CalendarMultiProps = BaseCalendarProps &
  MultiCalendarMode & {
    onChange: MultiChange
  }

type CalendarRangeProps = BaseCalendarProps &
  RangeCalendarMode & {
    onChange: RangeChange
  }

type CalendarSingleProps = BaseCalendarProps &
  SingleCalendarMode & {
    onChange: SingleChange
  }

function Calendar(
  props: CalendarSingleProps | CalendarRangeProps | CalendarMultiProps
) {
  if (props.singleMonth) {
    return (
      <MonthCalendar
        date={props.date}
        dateMode={props.dateMode}
        disableWeekDays={props.disableWeekDays}
        endYear={props.endYear}
        locale={props.locale}
        onChange={props.onChange as SingleChange}
        onMonthConfirm={props.onMonthConfirm}
        startWeekOnMonday={props.startWeekOnMonday}
        startYear={props.startYear}
        validRange={props.validRange}
      >
        {props.children}
      </MonthCalendar>
    )
  }
  return <ScrollCalendar {...props} />
}

function ScrollCalendar(
  props: CalendarSingleProps | CalendarRangeProps | CalendarMultiProps
) {
  const theme = useTheme()

  const [focusedDate, setFocusedDate] = useState<Date | undefined>(undefined)
  const [navigateDate, setNavigateDate] = useState<Date | undefined>(undefined)

  const [selectedYear, setSelectedYear] = useState<number | undefined>(
    undefined
  )

  const [selectingMonth, setSelectingMonth] = useState(false)
  const [selectingYear, setSelectingYear] = useState(false)

  const {
    date,
    dateMode,
    dates,
    dayContent,
    dayContentPosition,
    dayContentStyle,
    disableWeekDays,
    endDate,
    endYear,
    fill = false,
    initialLayout,
    keyboardEnabled = true,
    locale,
    mode,
    onChange,
    onKeyboardConfirm,
    onSelectingYearChange,
    startDate,
    startWeekOnMonday,
    startYear,
    validRange,
  } = props

  const datesRef = useLatest<CalendarDates>(dates)
  const endDateRef = useLatest<CalendarDate>(endDate)

  const onChangeRef = useLatest<RangeChange | SingleChange | MultiChange>(
    onChange
  )

  const startDateRef = useLatest<CalendarDate>(startDate)

  const firstDate = startDate || date || dates?.[0]
  const primaryColor = themeColor(theme.colors.primary)
  const roundness = theme.shapes.corner.extraSmall

  const scrollMode =
    mode === 'range' || mode === 'multiple' ? 'vertical' : 'horizontal'

  const selectColor = theme.colors.secondaryContainer
  const selectColorValue = themeColor(selectColor)
  const startWeekOnMondayValue = startWeekOnMonday || false

  const onMoveDay = (deltaDays: number) => {
    const next = moveEnabledCalendarDay(
      focusedDate || date || new Date(),
      deltaDays,
      {
        disabledDates: validRange?.disabledDates,
        endDate: validRange?.endDate,
        endYear,
        startDate: validRange?.startDate,
        startYear,
      }
    )
    if (!next) return
    setFocusedDate(next)
    setNavigateDate(next)
  }

  const onMoveFocus = (delta: number) => {
    setFocusedDate((prev) => addMonths(prev || date || new Date(), delta))
  }

  const onOpenMonthMenu = () => {
    setSelectingYear(false)
    setSelectingMonth((prev) => !prev)
  }

  const onOpenYearMenu = () => {
    const year = (focusedDate || date || new Date()).getFullYear()
    setSelectedYear(year)
    setSelectingMonth(false)
    setSelectingYear(true)
  }

  const onPressDate = useCallback(
    (pressed: Date) => {
      const next = pressDate(
        {
          dateMode,
          dates: datesRef.current,
          endDate: endDateRef.current,
          mode,
          startDate: startDateRef.current,
        },
        pressed
      )
      if (next.dates) datesRef.current = next.dates
      ;(onChangeRef.current as (value: PressedDate) => void)(next)
    },
    [dateMode, datesRef, endDateRef, mode, onChangeRef, startDateRef]
  )

  const onPressMonth = (month: number) => {
    const base = focusedDate || date || new Date()
    const day = Math.min(
      base.getDate(),
      getDaysInMonth({ month, year: base.getFullYear() })
    )
    const next = new Date(base.getFullYear(), month, day)
    setFocusedDate(next)
    setNavigateDate(next)
    setSelectingMonth(false)
  }

  const onPressYear = useCallback((year: number) => {
    setSelectedYear(year)
    setSelectingYear((prev) => !prev)
  }, [])

  const renderHeader = ({
    endInset,
    onNext,
    onPrev,
  }: {
    endInset?: number
    onNext: () => void
    onPrev: () => void
  }) => (
    <CalendarHeader
      disableWeekDays={disableWeekDays}
      endInset={endInset}
      locale={locale}
      onNext={onNext}
      onPrev={onPrev}
      scrollMode={scrollMode}
      selectingYear={selectingYear}
      startWeekOnMonday={startWeekOnMondayValue}
    />
  )

  const renderItem = ({
    active,
    index,
  }: {
    active?: boolean
    index: number
  }) => {
    const shownMonth = monthFromIndex(index, startYear, endYear)
    const shown = monthSelectionProps(shownMonth.year, shownMonth.month, mode, {
      date,
      dates,
      endDate,
      focusedDate,
      startDate,
    })
    return (
      <Month
        key={index}
        date={shown.date}
        dates={shown.dates}
        dayContent={dayContent}
        dayContentPosition={dayContentPosition}
        dayContentStyle={dayContentStyle}
        disableWeekDays={disableWeekDays}
        endDate={shown.endDate}
        endYear={endYear}
        fallbackTabStop={active}
        focusedDate={shown.focusedDate}
        index={index}
        locale={locale}
        mode={mode}
        onNavigateToDate={active === false ? undefined : setNavigateDate}
        onPressDate={onPressDate}
        onPressYear={onPressYear}
        primaryColor={primaryColor}
        roundness={roundness}
        scrollMode={scrollMode}
        selectColor={selectColorValue}
        selectingYear={selectingYear}
        showOutsideDays={false}
        startDate={shown.startDate}
        startWeekOnMonday={startWeekOnMondayValue}
        startYear={startYear}
        validRange={validRange}
      />
    )
  }

  useEffect(() => {
    onSelectingYearChange?.(scrollMode === 'horizontal' && selectingYear)
  }, [onSelectingYearChange, scrollMode, selectingYear])

  return (
    <View
      style={
        scrollMode === 'horizontal' && !fill
          ? sharedStyles.hug
          : [sharedStyles.root, sharedStyles.minHeightZero]
      }
    >
      <Swiper
        endYear={endYear}
        focusDate={navigateDate}
        initialIndex={getInitialIndex(firstDate, startYear, endYear)}
        initialLayout={initialLayout}
        keyboardEnabled={keyboardEnabled}
        onFocusDate={setFocusedDate}
        onKeyboardConfirm={onKeyboardConfirm}
        onMoveDay={onMoveDay}
        onMoveFocus={onMoveFocus}
        onOpenMonthMenu={onOpenMonthMenu}
        onOpenYearMenu={onOpenYearMenu}
        renderHeader={renderHeader}
        renderItem={renderItem}
        scrollMode={scrollMode}
        selectedYear={selectedYear}
        startWeekOnMonday={startWeekOnMondayValue}
        startYear={startYear}
      />
      {scrollMode === 'horizontal' && selectingMonth ? (
        <MonthMenu
          locale={locale}
          onPressMonth={onPressMonth}
          selectedMonth={(focusedDate || date || new Date()).getMonth()}
        />
      ) : null}
      {scrollMode === 'horizontal' && selectingYear ? (
        <YearPicker
          endYear={endYear || defaultEndYear}
          onPressYear={onPressYear}
          selectedYear={selectedYear}
          selectingYear={selectingYear}
          startYear={startYear || defaultStartYear}
        />
      ) : null}
    </View>
  )
}

export type { MonthCalendarNav }

export type {
  CalendarDate,
  CalendarDates,
  DayContentPosition,
  DayContentRenderer,
  ModeType,
  MultiChange,
  MultiConfirm,
  RangeChange,
  ScrollModeType,
  SingleChange,
  ValidRangeType,
}

export default memo(Calendar)
