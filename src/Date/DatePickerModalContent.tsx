import { memo, type ReactNode, useCallback, useEffect, useState } from 'react'
import {
  FlatList,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { Button, Divider, useTheme } from 'react-native-paper'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { sharedStyles } from '../shared/styles'
import { themeColor, useIsLargeScreen, useLatest } from '../shared/utils'
import { focusRingReach } from '../Time/timeUtils'
import { actionLabels } from '../translations/utils'
import AnimatedCrossView from './AnimatedCrossView'
import Calendar, { type BaseCalendarProps } from './Calendar'
import { calendarControlInset } from './CalendarHeader'
import DatePickerInputForm from './DatePickerInputForm'
import DatePickerModalContentHeader, {
  HeaderPickProps,
} from './DatePickerModalContentHeader'
import DatePickerModalHeader from './DatePickerModalHeader'
import DatePickerModalHeaderBackground from './DatePickerModalHeaderBackground'
import DatePickerModalStatusBar from './DatePickerModalStatusBar'
import { areDatesOnSameDay } from './dateUtils'
import { confirmDates } from './selection'
import type {
  CalendarDate,
  CalendarDates,
  MultiChange,
  MultiConfirm,
  RangeCalendarMode,
  RangeChange,
  SingleChange,
} from './types'

interface DatePickerModalContentBaseProps {
  disableSafeTop?: boolean
  disableStatusBar?: boolean
  displayMode?: 'calendar' | 'input'
  inputEnabled?: boolean
  inputFormat?: string
  layout?: 'card'
  locale: string
  onCalendarLayout?: (layout: { height: number; width: number }) => void
  onDismiss: () => void
  onDisplayModeChange?: (mode: 'calendar' | 'input') => void
  onRequestInput?: () => void
  saveLabelDisabled?: boolean
  statusBarOnTopOfBackdrop?: boolean
  supportingText?: string
  uppercase?: boolean
}
export interface DatePickerModalContentMultiProps
  extends HeaderPickProps, BaseCalendarProps, DatePickerModalContentBaseProps {
  mode: 'multiple'
  onChange?: MultiChange
  onConfirm: MultiConfirm
}
export type DatePickerModalContentRangeProps = HeaderPickProps &
  BaseCalendarProps &
  DatePickerModalContentBaseProps &
  RangeCalendarMode & {
    onChange?: RangeChange
    onConfirm: RangeChange
  }
export interface DatePickerModalContentSingleProps
  extends HeaderPickProps, BaseCalendarProps, DatePickerModalContentBaseProps {
  dateMode?: 'start' | 'end'
  mode: 'single'
  onChange?: SingleChange
  onConfirm: SingleChange
}
export type LocalState = {
  date: CalendarDate
  dates: CalendarDates
  endDate: CalendarDate
  startDate: CalendarDate
}

function isSameDayRange(
  mode: string,
  { endDate, startDate }: Pick<LocalState, 'endDate' | 'startDate'>
) {
  return (
    mode === 'range' &&
    !!startDate &&
    !!endDate &&
    areDatesOnSameDay(startDate, endDate)
  )
}

export function DatePickerModalContent(
  props:
    | DatePickerModalContentRangeProps
    | DatePickerModalContentSingleProps
    | DatePickerModalContentMultiProps
) {
  const insets = useSafeAreaInsets()
  const windowSize = useWindowDimensions()
  const isLargeScreen = useIsLargeScreen()
  const theme = useTheme()

  const [collapsed, setCollapsed] = useState(
    () => props.mode === 'multiple' || props.displayMode !== 'input'
  )

  const [focusOnInput, setFocusOnInput] = useState(false)
  const [inputValid, setInputValid] = useState(true)
  const [selectingYear, setSelectingYear] = useState(false)

  const actionColor = themeColor(theme.colors.primary)

  const {
    date,
    dateMode,
    dates,
    dayContent,
    dayContentPosition,
    dayContentStyle,
    disableSafeTop,
    disableStatusBar,
    disableWeekDays,
    displayMode,
    endDate,
    endYear,
    initialLayout,
    layout,
    locale,
    mode,
    onCalendarLayout,
    onChange,
    onConfirm,
    onDismiss,
    onDisplayModeChange,
    onRequestInput,
    startDate,
    startWeekOnMonday,
    startYear,
    statusBarOnTopOfBackdrop,
    validRange,
  } = props

  const [state, setState] = useState<LocalState>({
    date,
    dates,
    endDate,
    startDate,
  })
  const [stateSource, setStateSource] = useState<LocalState>(state)

  if (
    stateSource.date !== date ||
    stateSource.dates !== dates ||
    stateSource.endDate !== endDate ||
    stateSource.startDate !== startDate
  ) {
    const next = { date, dates, endDate, startDate }
    setStateSource(next)
    setState(next)
  }

  const onDisplayModeChangeRef = useLatest(onDisplayModeChange)

  const cardLayout = layout === 'card'
  const defaultUppercase = false
  const fillYearList = mode === 'single' && selectingYear && !isLargeScreen
  const hugCalendar = mode === 'single' && !fillYearList

  const sameDayRange = isSameDayRange(mode, state)

  const showFooter = isLargeScreen || cardLayout
  const showSheetHeader = !isLargeScreen && !cardLayout
  const phoneLandscape = showSheetHeader && windowSize.width > windowSize.height

  const horizontalInset = showSheetHeader
    ? { paddingLeft: insets.left, paddingRight: insets.right }
    : null

  const uppercase = props.uppercase ?? defaultUppercase

  const { cancelLabel, confirmLabel } = actionLabels({
    locale,
    saveLabel: props.saveLabel,
    uppercase,
  })

  const onCalendarContainerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { height, width } = event.nativeEvent.layout
      const inset = showSheetHeader ? insets.left + insets.right : 0
      const calendarWidth = width - inset
      if (onCalendarLayout && calendarWidth > 0 && height > 0) {
        onCalendarLayout({ height, width: calendarWidth })
      }
    },
    [insets.left, insets.right, onCalendarLayout, showSheetHeader]
  )

  const onInnerChange = useCallback(
    (params: Partial<LocalState>) => {
      if (onChange) {
        ;(onChange as (next: Partial<LocalState>) => void)(params)
      }
      setState((prev) => ({ ...prev, ...params }))
    },
    [onChange]
  )

  const confirmState = useCallback(
    (next: LocalState) => {
      const confirmed = confirmDates(mode, next, true)
      if (!confirmed) return
      ;(onConfirm as (value: typeof confirmed) => void)(confirmed)
    },
    [mode, onConfirm]
  )

  const onInnerConfirm = useCallback(
    () => confirmState(state),
    [confirmState, state]
  )

  const onKeyboardConfirm = (picked?: Partial<LocalState>) => {
    const next = { ...state, ...picked }
    if (props.saveLabelDisabled || isSameDayRange(mode, next)) return
    confirmState(next)
  }

  const onInputValidityChange = useCallback((valid: boolean) => {
    setInputValid(valid)
  }, [])

  const reportDisplayMode = useCallback(
    (nextCollapsed: boolean) => {
      onDisplayModeChangeRef.current?.(
        !nextCollapsed && mode !== 'multiple' ? 'input' : 'calendar'
      )
    },
    [mode, onDisplayModeChangeRef]
  )

  const onToggleCollapse = useCallback(() => {
    if (onRequestInput && collapsed) {
      onRequestInput()
      return
    }
    setFocusOnInput(true)
    setCollapsed(false)
    reportDisplayMode(false)
  }, [collapsed, onRequestInput, reportDisplayMode])

  const showCalendar = useCallback(() => {
    setCollapsed(true)
    reportDisplayMode(true)
  }, [reportDisplayMode])

  useEffect(() => {
    const nextCollapsed = mode === 'multiple' || displayMode !== 'input'
    setCollapsed(nextCollapsed)
    reportDisplayMode(nextCollapsed)
  }, [displayMode, mode, reportDisplayMode])

  if ((mode === 'single' || mode === 'range') && !collapsed) {
    const form = (
      <DatePickerInputForm
        autoFocus={focusOnInput || displayMode === 'input'}
        calendarIcon={props.calendarIcon}
        date={state.date}
        endDate={state.endDate}
        endLabel={props.endLabel}
        inputEnabled={props.inputEnabled}
        insetDivider={phoneLandscape}
        label={props.label}
        locale={locale}
        mode={mode}
        onChange={onInnerChange}
        onConfirm={onInnerConfirm}
        onDismiss={onDismiss}
        onRequestCalendar={showCalendar}
        onValidityChange={onInputValidityChange}
        placeholder={props.placeholder}
        saveLabel={props.saveLabel}
        saveLabelDisabled={props.saveLabelDisabled}
        showActions={!showSheetHeader}
        startDate={state.startDate}
        startLabel={props.startLabel}
        supportingText={props.supportingText}
        uppercase={uppercase}
        validRange={validRange}
        withDateFormatInLabel={props.withDateFormatInLabel}
      />
    )
    if (!showSheetHeader) return form
    return (
      <View style={sharedStyles.root}>
        <DatePickerModalHeaderBackground
          disableWeekDays={disableWeekDays}
          divider={false}
          insetHorizontal
        >
          <DatePickerModalStatusBar
            disableSafeTop={!!disableSafeTop}
            disableStatusBar={!!disableStatusBar}
            statusBarOnTopOfBackdrop={!!statusBarOnTopOfBackdrop}
          />
          <DatePickerModalHeader
            closeIcon={props.closeIcon}
            contentInset={phoneLandscape ? formInset : undefined}
            disableWeekDays={disableWeekDays}
            locale={locale}
            onDismiss={onDismiss}
            onSave={onInnerConfirm}
            saveLabel={props.saveLabel}
            saveLabelDisabled={
              (props.saveLabelDisabled ?? false) || !inputValid || sameDayRange
            }
            uppercase={uppercase}
          />
        </DatePickerModalHeaderBackground>
        <View style={[sharedStyles.root, horizontalInset]}>{form}</View>
      </View>
    )
  }

  return (
    <>
      <DatePickerModalHeaderBackground
        disableWeekDays={disableWeekDays}
        insetHorizontal={showSheetHeader}
      >
        <DatePickerModalStatusBar
          disableSafeTop={!!disableSafeTop}
          disableStatusBar={!!disableStatusBar}
          statusBarOnTopOfBackdrop={!!statusBarOnTopOfBackdrop}
        />
        {showSheetHeader ? (
          <DatePickerModalHeader
            closeIcon={props.closeIcon}
            compact={mode === 'range'}
            disableWeekDays={disableWeekDays}
            locale={locale}
            onDismiss={onDismiss}
            onSave={onInnerConfirm}
            saveLabel={props.saveLabel}
            saveLabelDisabled={
              (props.saveLabelDisabled ?? false) || sameDayRange
            }
            uppercase={uppercase}
          />
        ) : null}
        <DatePickerModalContentHeader
          allowEditing={props.allowEditing ?? true}
          calendarIcon={props.calendarIcon}
          collapsed={collapsed}
          disableWeekDays={disableWeekDays}
          editIcon={props.editIcon}
          emptyLabel={props.emptyLabel}
          endLabel={props.endLabel}
          headerSeparator={props.headerSeparator}
          label={props.label}
          layout={props.layout}
          locale={locale}
          mode={mode}
          moreLabel={props.moreLabel}
          onToggle={onToggleCollapse}
          startLabel={props.startLabel}
          state={state}
          uppercase={uppercase}
        />
      </DatePickerModalHeaderBackground>
      <CalendarFrame
        bottomInset={showSheetHeader ? insets.bottom : 0}
        horizontalInset={horizontalInset}
        hug={hugCalendar}
        onLayout={Platform.OS === 'web' ? undefined : onCalendarContainerLayout}
        scrolls={mode === 'single'}
      >
        <AnimatedCrossView
          calendar={
            <Calendar
              date={state.date}
              dateMode={dateMode}
              dates={state.dates}
              dayContent={dayContent}
              dayContentPosition={dayContentPosition}
              dayContentStyle={dayContentStyle}
              disableWeekDays={disableWeekDays}
              endDate={state.endDate}
              endYear={endYear}
              fill={fillYearList}
              initialLayout={initialLayout}
              keyboardEnabled={collapsed}
              locale={locale}
              mode={mode}
              onChange={onInnerChange}
              onKeyboardConfirm={onKeyboardConfirm}
              onSelectingYearChange={setSelectingYear}
              startDate={state.startDate}
              startWeekOnMonday={startWeekOnMonday}
              startYear={startYear}
              validRange={validRange}
            />
          }
          calendarEdit={null}
          collapsed={collapsed}
          fill={!hugCalendar}
        />
      </CalendarFrame>
      {showFooter ? (
        <View>
          {selectingYear && collapsed ? (
            <Divider style={{ backgroundColor: theme.colors.outlineVariant }} />
          ) : null}
          <View style={styles.actions}>
            <Button
              labelStyle={styles.actionLabel}
              mode="text"
              onPress={onDismiss}
              style={styles.action}
              testID="react-native-paper-dates-cancel"
              textColor={actionColor}
            >
              {cancelLabel}
            </Button>
            <Button
              disabled={(props.saveLabelDisabled ?? false) || sameDayRange}
              labelStyle={styles.actionLabel}
              mode="text"
              onPress={onInnerConfirm}
              style={styles.action}
              testID="react-native-paper-dates-confirm"
              textColor={actionColor}
            >
              {confirmLabel}
            </Button>
          </View>
        </View>
      ) : null}
    </>
  )
}

function CalendarFrame({
  bottomInset,
  children,
  horizontalInset,
  hug,
  onLayout,
  scrolls,
}: {
  bottomInset: number
  children: ReactNode
  horizontalInset: ViewStyle | null
  hug: boolean
  onLayout?: (event: LayoutChangeEvent) => void
  scrolls: boolean
}) {
  const frame = [
    hug ? sharedStyles.hug : sharedStyles.root,
    sharedStyles.minHeightZero,
    sharedStyles.overflowHidden,
  ]

  if (!scrolls) {
    return (
      <View onLayout={onLayout} style={[frame, horizontalInset]}>
        {children}
      </View>
    )
  }

  return (
    <FlatList
      alwaysBounceVertical={false}
      contentContainerStyle={[
        horizontalInset,
        hug ? { paddingBottom: bottomInset } : styles.fillContent,
      ]}
      data={noItems}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={<>{children}</>}
      ListHeaderComponentStyle={hug ? undefined : styles.fillContent}
      onLayout={onLayout}
      renderItem={renderNoItem}
      scrollEnabled={hug}
      style={[
        frame,
        Platform.OS === 'web' ? styles.calendarScrollRingClearance : null,
      ]}
      testID="react-native-paper-dates-calendar-scroll"
    />
  )
}

const arrowRingClearance = focusRingReach - calendarControlInset + 1
const formInset = 24

const noItems: never[] = []

function renderNoItem() {
  return null
}

const styles = StyleSheet.create({
  action: {
    minHeight: 40,
    minWidth: 64,
  },
  actionLabel: {
    marginVertical: 0,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  calendarScrollRingClearance: {
    marginTop: -arrowRingClearance,
    paddingTop: arrowRingClearance,
  },
  fillContent: {
    flexGrow: 1,
  },
})

export default memo(DatePickerModalContent)
