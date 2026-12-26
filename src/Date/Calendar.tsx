import {
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Platform, type StyleProp, View, type ViewStyle } from 'react-native'
import { useTheme } from 'react-native-paper'

import { sharedStyles } from '../shared/styles'
import { themeColor, useLatest } from '../shared/utils'
import CalendarHeader from './CalendarHeader'
import {
  addMonths,
  differenceInMonths,
  defaultEndYear,
  defaultStartYear,
  getDaysInMonth,
  getInitialFocusDay,
  getInitialIndex,
  isCalendarDayUnavailable,
  monthFromIndex,
  moveEnabledCalendarDay,
} from './dateUtils'
import type { FocusClaim } from './Day'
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
  onKeyboardConfirm?: (picked?: PressedDate) => void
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

  const [navigateDate, setNavigateDate] = useState<Date | undefined>(undefined)

  const [selectedYear, setSelectedYear] = useState<number | undefined>(
    undefined
  )

  const [selectingMonth, setSelectingMonth] = useState(false)
  const [selectingYear, setSelectingYear] = useState(false)
  const [today] = useState(() => new Date())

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

  const bounds = {
    disabledDates: validRange?.disabledDates,
    endDate: validRange?.endDate,
    endYear,
    startDate: validRange?.startDate,
    startYear,
  }

  const [focusedDate, setFocusedDate] = useState<Date | undefined>(() =>
    Platform.OS === 'web'
      ? getInitialFocusDay(firstDate || new Date(), bounds)
      : undefined
  )

  const focusPending = useRef<FocusClaim>({ preventScroll: true })
  const focusedDay = useRef<Date | undefined>(undefined)

  const menuOpen = selectingMonth || selectingYear
  const primaryColor = themeColor(theme.colors.primary)
  const roundness = theme.shapes.corner.extraSmall

  const scrollMode =
    mode === 'range' || mode === 'multiple' ? 'vertical' : 'horizontal'

  const selectColor = theme.colors.secondaryContainer
  const selectColorValue = themeColor(selectColor)
  const startWeekOnMondayValue = startWeekOnMonday || false

  const claimFocus = useCallback(() => {
    const pending = focusPending.current
    focusPending.current = undefined
    return pending
  }, [])

  const closeMenu = () => {
    setSelectingMonth(false)
    setSelectingYear(false)
  }

  const moveFocus = (next: Date) => {
    focusPending.current = {}
    setFocusedDate(next)
  }

  const getFocusedDay = useCallback(() => focusedDay.current, [])

  const onFocusDay = useCallback((day: Date | undefined) => {
    focusedDay.current = day
  }, [])

  const onMoveDay = (deltaDays: number) => {
    const next = moveEnabledCalendarDay(
      focusedDay.current || focusedDate || date || new Date(),
      deltaDays,
      bounds
    )
    if (!next) return
    moveFocus(next)
    setNavigateDate(next)
  }

  const onMoveFocus = (delta: number) => {
    moveFocus(
      addMonths(focusedDay.current || focusedDate || date || new Date(), delta)
    )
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
      return next
    },
    [dateMode, datesRef, endDateRef, mode, onChangeRef, startDateRef]
  )

  const onEnter = (day?: Date) => {
    if (!day) {
      onKeyboardConfirm?.()
      return
    }
    if (isCalendarDayUnavailable(day, bounds)) return
    const picked = onPressDate(day)
    if (
      mode === 'single' ||
      (mode === 'range' && picked.startDate && picked.endDate)
    ) {
      onKeyboardConfirm?.(picked)
    }
  }

  const onPressMonth = (month: number) => {
    const base = focusedDate || date || new Date()
    const day = Math.min(
      base.getDate(),
      getDaysInMonth({ month, year: base.getFullYear() })
    )
    const next = new Date(base.getFullYear(), month, day)
    moveFocus(next)
    setNavigateDate(next)
    setSelectingMonth(false)
  }

  const onPressYear = (year: number) => {
    setSelectedYear(year)
    setSelectingYear((prev) => !prev)
    const base = focusedDate || date || new Date()
    const months = (year - base.getFullYear()) * 12
    if (months) moveFocus(addMonths(base, months))
  }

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
      menuOpen={menuOpen}
      onNext={onNext}
      onPrev={onPrev}
      scrollMode={scrollMode}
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
        claimFocus={claimFocus}
        date={shown.date}
        dates={shown.dates}
        dayContent={dayContent}
        dayContentPosition={dayContentPosition}
        dayContentStyle={dayContentStyle}
        disableWeekDays={disableWeekDays}
        endDate={shown.endDate}
        endYear={endYear}
        fallbackTabStop={
          active &&
          (scrollMode === 'horizontal' ||
            !focusedDate ||
            Math.abs(
              differenceInMonths(
                focusedDate,
                new Date(shownMonth.year, shownMonth.month, 1)
              )
            ) > 1)
        }
        focusedDate={shown.focusedDate}
        index={index}
        key={index}
        locale={locale}
        menuOpen={scrollMode === 'horizontal' && menuOpen}
        mode={mode}
        onFocusDay={onFocusDay}
        onNavigateToDate={active === false ? undefined : setNavigateDate}
        onPressDate={onPressDate}
        onPressYear={selectingMonth ? closeMenu : onPressYear}
        primaryColor={primaryColor}
        roundness={roundness}
        scrollMode={scrollMode}
        selectColor={selectColorValue}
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
        getFocusedDay={getFocusedDay}
        initialIndex={getInitialIndex(firstDate, startYear, endYear)}
        initialLayout={initialLayout}
        keyboardEnabled={
          keyboardEnabled && !(scrollMode === 'horizontal' && menuOpen)
        }
        onFocusDate={moveFocus}
        onKeyboardConfirm={onEnter}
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
          onClose={closeMenu}
          onPressMonth={onPressMonth}
          selectedMonth={(focusedDate || date || today).getMonth()}
        />
      ) : null}
      {scrollMode === 'horizontal' && selectingYear ? (
        <YearPicker
          endYear={endYear || defaultEndYear}
          onClose={closeMenu}
          onPressYear={onPressYear}
          selectedYear={selectedYear}
          selectingYear={selectingYear}
          startYear={startYear || defaultStartYear}
          validRange={validRange}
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
