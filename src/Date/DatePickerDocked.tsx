import { memo, useEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import {
  Button,
  Divider,
  Icon,
  IconButton,
  Surface,
  Text,
  useTheme,
} from 'react-native-paper'

import { dateTimeFormat } from '../shared/intl'
import { chevronIcon, useDialogProps, useIsRtl } from '../shared/rtl'
import ShortcutTip, { shortcutAttrs } from '../shared/ShortcutTip'
import StateLayer from '../shared/StateLayer'
import { sharedStyles } from '../shared/styles'
import TouchTarget from '../shared/TouchTarget'
import { supportedOrientations, themeColor } from '../shared/utils'
import { actionLabels, getTranslation } from '../translations/utils'
import Calendar from './Calendar'
import type {
  CalendarDate,
  DisableWeekDaysType,
  SingleChange,
  ValidRangeType,
} from './types'

export type DatePickerAnchor = {
  height: number
  width: number
  x: number
  y: number
}

export type DatePickerDockedProps = {
  anchor?: DatePickerAnchor | null
  date?: CalendarDate
  dateMode?: 'start' | 'end'
  disableWeekDays?: DisableWeekDaysType
  endYear?: number
  locale: string
  onConfirm: SingleChange
  onDismiss: () => void
  saveLabel?: string
  saveLabelDisabled?: boolean
  startWeekOnMonday?: boolean
  startYear?: number
  uppercase?: boolean
  validRange?: ValidRangeType
  visible: boolean
}

const actionHeight = 40
const actionPaddingBottom = 8
const actionPaddingTop = 8
const anchorGap = 8
const backdropTapSlop = 10
const cardWidth = 360
const cornerRadius = 16
const dayHeaderInset = 12
let focusVisibleListeners = 0
const headerGap = 8
const headerPaddingTop = 8
const headerRowHeight = 48
const iconButtonSize = 40
let lastInputWasKeyboard = false
const menuButtonHeight = 40
const menuButtonPadding = 8
const menuIconGap = 8
const menuLabelInset = 16 + 24 + 16 - menuButtonPadding
const minTouchTarget = 48

const actionHitSlop = {
  bottom: (minTouchTarget - actionHeight) / 2,
  top: (minTouchTarget - actionHeight) / 2,
}

const iconHitSlop = {
  bottom: (minTouchTarget - iconButtonSize) / 2,
  top: (minTouchTarget - iconButtonSize) / 2,
}

const leftIconHitSlop = {
  ...iconHitSlop,
  left: minTouchTarget - iconButtonSize,
}

const rightIconHitSlop = {
  ...iconHitSlop,
  right: minTouchTarget - iconButtonSize,
}

const menuHitSlop = {
  bottom: (minTouchTarget - menuButtonHeight) / 2,
  top: (minTouchTarget - menuButtonHeight) / 2,
}

const screenInset = 8

function focusFieldAt({ clientX, clientY }: MouseEvent) {
  const field = document
    .elementsFromPoint?.(clientX, clientY)
    .find((node) => node instanceof HTMLInputElement)
  if (field) requestAnimationFrame(() => (field as HTMLElement).focus())
}

function listenForFocusVisibleInput() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return () => {}
  }
  const target = window
  if (typeof target.addEventListener !== 'function') {
    return () => {}
  }
  if (focusVisibleListeners === 0) {
    target.addEventListener('keydown', onFocusVisibleKeyDown, true)
    target.addEventListener('mousedown', onFocusVisiblePointer, true)
    target.addEventListener('pointerdown', onFocusVisiblePointer, true)
    target.addEventListener('touchstart', onFocusVisiblePointer, true)
  }
  focusVisibleListeners += 1
  return () => {
    focusVisibleListeners -= 1
    if (
      focusVisibleListeners === 0 &&
      typeof target.removeEventListener === 'function'
    ) {
      target.removeEventListener('keydown', onFocusVisibleKeyDown, true)
      target.removeEventListener('mousedown', onFocusVisiblePointer, true)
      target.removeEventListener('pointerdown', onFocusVisiblePointer, true)
      target.removeEventListener('touchstart', onFocusVisiblePointer, true)
    }
  }
}

function onFocusVisibleKeyDown(event: Event) {
  const keyEvent = event as unknown as {
    altKey?: boolean
    ctrlKey?: boolean
    metaKey?: boolean
  }
  if (keyEvent.metaKey || keyEvent.altKey || keyEvent.ctrlKey) return
  lastInputWasKeyboard = true
}

function onFocusVisiblePointer() {
  lastInputWasKeyboard = false
}

export function placeDockedCard({
  anchor,
  cardHeight,
  cardWidth: width,
  windowHeight,
  windowWidth,
}: {
  anchor: DatePickerAnchor
  cardHeight: number
  cardWidth: number
  windowHeight: number
  windowWidth: number
}) {
  const maxLeft = Math.max(screenInset, windowWidth - width - screenInset)
  let left = anchor.x
  if (left + width > windowWidth - screenInset) {
    left = anchor.x + anchor.width - width
  }
  left = Math.min(Math.max(screenInset, left), maxLeft)
  const below = anchor.y + anchor.height + anchorGap
  const above = anchor.y - cardHeight - anchorGap
  const bottom = windowHeight - screenInset
  const top =
    below + cardHeight <= bottom
      ? below
      : above >= screenInset
        ? above
        : Math.max(screenInset, bottom - cardHeight)
  return { left, top }
}

function useMenuButtonInteraction(disabled: boolean, open: boolean) {
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)

  useEffect(() => listenForFocusVisibleInput(), [])

  useEffect(() => {
    setPressed(false)
    setHovered(false)
    if (Platform.OS !== 'web' || !lastInputWasKeyboard) {
      setFocused(false)
    }
  }, [disabled, open])

  return {
    focused: !disabled && Platform.OS === 'web' && focused,
    hovered: !disabled && hovered,
    onBlur: () => setFocused(false),
    onFocus: () => {
      if (Platform.OS === 'web' && lastInputWasKeyboard) {
        setFocused(true)
        return
      }
      setFocused(false)
    },
    onHoverIn: () => setHovered(true),
    onHoverOut: () => setHovered(false),
    onPress: () => {
      lastInputWasKeyboard = false
      setPressed(false)
      setHovered(false)
      setFocused(false)
    },
    onPressIn: () => {
      lastInputWasKeyboard = false
      setPressed(true)
    },
    onPressOut: () => setPressed(false),
    pressed: !disabled && pressed,
  }
}

function DatePickerDocked({
  anchor,
  date,
  dateMode,
  disableWeekDays,
  endYear,
  locale,
  onConfirm,
  onDismiss,
  saveLabel,
  saveLabelDisabled,
  startWeekOnMonday,
  startYear,
  uppercase,
  validRange,
  visible,
}: DatePickerDockedProps) {
  const theme = useTheme()
  const { height: windowHeight, width: windowWidth } = useWindowDimensions()

  const [cardHeight, setCardHeight] = useState(480)
  const dialogProps = useDialogProps(getTranslation(locale, 'selectSingle'))
  const pressStart = useRef({ x: 0, y: 0 })

  if (!visible) return null

  const actionColor = themeColor(theme.colors.primary)
  const anchorBox = anchor ?? { height: 0, width: 0, x: 8, y: 8 }

  const { cancelLabel, confirmLabel } = actionLabels({
    locale,
    saveLabel,
    uppercase,
  })

  const width = Math.min(cardWidth, Math.max(windowWidth - 16, 0))

  const maxHeight = Math.max(windowHeight - 2 * screenInset, 0)

  const onBackdropPressIn = (event: GestureResponderEvent) => {
    pressStart.current = {
      x: event.nativeEvent.pageX,
      y: event.nativeEvent.pageY,
    }
  }

  const onBackdropPress = (event: GestureResponderEvent) => {
    const moved = Math.hypot(
      event.nativeEvent.pageX - pressStart.current.x,
      event.nativeEvent.pageY - pressStart.current.y
    )
    if (moved < backdropTapSlop) onDismiss()
  }

  const { left, top } = placeDockedCard({
    anchor: anchorBox,
    cardHeight,
    cardWidth: width,
    windowHeight,
    windowWidth,
  })

  return (
    <Modal
      {...dialogProps}
      animationType="none"
      onRequestClose={onDismiss}
      supportedOrientations={supportedOrientations}
      transparent
      visible
    >
      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {Platform.OS === 'web' ? (
          <View
            onClick={(event) => {
              onDismiss()
              focusFieldAt(event as unknown as MouseEvent)
            }}
            style={StyleSheet.absoluteFill}
            testID="react-native-paper-dates-docked-backdrop"
          />
        ) : (
          <Pressable
            accessibilityLabel={getTranslation(locale, 'close')}
            onPress={onBackdropPress}
            onPressIn={onBackdropPressIn}
            style={StyleSheet.absoluteFill}
            testID="react-native-paper-dates-docked-backdrop"
          />
        )}
        <Surface
          backgroundColor={theme.colors.surfaceContainerHigh}
          borderRadius={cornerRadius}
          elevation={3}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.height
            if (next > 0 && Math.abs(next - cardHeight) > 1) setCardHeight(next)
          }}
          style={[styles.card, { left, top, width }]}
          testID="react-native-paper-dates-docked-surface"
        >
          <View
            style={[styles.clip, { borderRadius: cornerRadius, maxHeight }]}
          >
            <Calendar
              date={date}
              dateMode={dateMode}
              disableWeekDays={disableWeekDays}
              endYear={endYear}
              locale={locale}
              mode="single"
              onChange={() => undefined}
              onMonthConfirm={saveLabelDisabled ? undefined : onConfirm}
              singleMonth
              startWeekOnMonday={startWeekOnMonday}
              startYear={startYear}
              validRange={validRange}
            >
              {(nav) => {
                const content = (
                  <>
                    {nav.body}
                    {nav.menu === 'day' ? (
                      <View style={styles.actions}>
                        <Button
                          contentStyle={styles.actionContent}
                          hitSlop={actionHitSlop}
                          labelStyle={styles.actionLabel}
                          mode="text"
                          onPress={onDismiss}
                          style={styles.action}
                          testID="react-native-paper-dates-docked-cancel"
                          textColor={actionColor}
                        >
                          {cancelLabel}
                        </Button>
                        <Button
                          contentStyle={styles.actionContent}
                          disabled={saveLabelDisabled ?? false}
                          hitSlop={actionHitSlop}
                          labelStyle={styles.actionLabel}
                          mode="text"
                          onPress={() => onConfirm({ date: nav.resolvedDate })}
                          style={styles.action}
                          testID="react-native-paper-dates-docked-confirm"
                          textColor={actionColor}
                        >
                          {confirmLabel}
                        </Button>
                      </View>
                    ) : null}
                  </>
                )
                return (
                  <>
                    <View
                      style={[
                        styles.toolbar,
                        nav.menu === 'day'
                          ? styles.toolbarDay
                          : styles.toolbarMenu,
                      ]}
                    >
                      <View
                        style={[
                          styles.toolbarSide,
                          nav.menu === 'day' ? null : styles.menuMonth,
                        ]}
                      >
                        <DockedStepper
                          disabled={nav.menu === 'year'}
                          label={dateTimeFormat(locale, {
                            month: 'short',
                          }).format(nav.visibleMonth)}
                          locale={locale}
                          onNext={() => nav.moveMonth(1)}
                          onOpen={nav.toggleMonth}
                          onPrev={() => nav.moveMonth(-1)}
                          open={nav.menu === 'month'}
                          testID="react-native-paper-dates-docked-month"
                          unit="month"
                        />
                      </View>
                      {nav.menu === 'day' ? (
                        <View style={styles.spacer} />
                      ) : null}
                      <View
                        style={[
                          styles.toolbarSide,
                          nav.menu === 'day' ? null : styles.menuYear,
                        ]}
                      >
                        <DockedStepper
                          disabled={nav.menu === 'month'}
                          label={String(nav.visibleMonth.getFullYear())}
                          locale={locale}
                          onNext={() => nav.moveYear(1)}
                          onOpen={nav.toggleYear}
                          onPrev={() => nav.moveYear(-1)}
                          open={nav.menu === 'year'}
                          testID="react-native-paper-dates-docked-year"
                          unit="year"
                        />
                      </View>
                    </View>
                    {nav.menu === 'day' ? null : (
                      <Divider
                        style={{ backgroundColor: theme.colors.outlineVariant }}
                        testID="react-native-paper-dates-docked-divider"
                      />
                    )}
                    {nav.menu === 'year' ? (
                      content
                    ) : (
                      <ScrollView
                        alwaysBounceVertical={false}
                        keyboardShouldPersistTaps="handled"
                        style={styles.scroll}
                        testID="react-native-paper-dates-docked-scroll"
                      >
                        {content}
                      </ScrollView>
                    )}
                  </>
                )
              }}
            </Calendar>
          </View>
        </Surface>
      </View>
    </Modal>
  )
}

function DockedStepper({
  disabled,
  label,
  locale,
  onNext,
  onOpen,
  onPrev,
  open,
  testID,
  unit,
}: {
  disabled: boolean
  label: string
  locale: string
  onNext: () => void
  onOpen: () => void
  onPrev: () => void
  open: boolean
  testID: string
  unit: 'month' | 'year'
}) {
  const interaction = useMenuButtonInteraction(disabled, open)
  const rtl = useIsRtl()
  const theme = useTheme()
  const chooseLabel = getTranslation(
    locale,
    unit === 'year' ? 'chooseYear' : 'chooseMonth',
    unit === 'year' ? 'Choose a year' : 'Choose a month'
  )
  const chooseHint = getTranslation(
    locale,
    unit === 'year' ? 'chooseYearHint' : 'chooseMonthHint',
    unit === 'year' ? 'Shift+Y' : 'Shift+M'
  )
  const nextLabel = getTranslation(
    locale,
    unit === 'year' ? 'nextYear' : 'nextMonth',
    unit === 'year' ? 'Next year' : 'Next month'
  )
  const nextHint = getTranslation(
    locale,
    unit === 'year' ? 'nextYearHint' : 'nextMonthHint',
    unit === 'year' ? 'Shift+Page Down' : 'Page Down'
  )
  const previousLabel = getTranslation(
    locale,
    unit === 'year' ? 'previousYear' : 'previousMonth',
    unit === 'year' ? 'Previous year' : 'Previous month'
  )
  const previousHint = getTranslation(
    locale,
    unit === 'year' ? 'previousYearHint' : 'previousMonthHint',
    unit === 'year' ? 'Shift+Page Up' : 'Page Up'
  )

  const labelColor = disabled
    ? theme.colors.onSurface
    : theme.colors.onSurfaceVariant

  const labelText = (
    <Text
      maxFontSizeMultiplier={1.5}
      numberOfLines={1}
      style={[styles.menuLabel, { color: labelColor }]}
      variant="labelLarge"
    >
      {label}
    </Text>
  )

  const menuControl = (
    <Pressable
      accessibilityLabel={`${label}, ${chooseLabel}`}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      aria-expanded={open}
      disabled={disabled}
      hitSlop={menuHitSlop}
      {...shortcutAttrs(`${label}, ${chooseLabel}`, chooseHint)}
      onBlur={interaction.onBlur}
      onFocus={interaction.onFocus}
      onHoverIn={interaction.onHoverIn}
      onHoverOut={interaction.onHoverOut}
      onPress={() => {
        interaction.onPress()
        onOpen()
      }}
      onPressIn={interaction.onPressIn}
      onPressOut={interaction.onPressOut}
      style={[styles.menuButton, sharedStyles.noOutline]}
      testID={testID}
    >
      <TouchTarget vertical={menuHitSlop.top} />
      <View pointerEvents="none" style={styles.menuState}>
        <StateLayer
          color={theme.colors.onSurfaceVariant}
          focused={interaction.focused}
          hovered={interaction.hovered}
          pressed={interaction.pressed}
        />
      </View>
      <View
        style={[styles.menuContent, disabled ? styles.menuLabelDisabled : null]}
      >
        {labelText}
        <Icon color={labelColor} size={18} source="menu-down" />
      </View>
    </Pressable>
  )

  const showArrows = !disabled && !open

  const align = unit === 'year' ? 'end' : 'start'

  return (
    <View style={styles.stepper}>
      {showArrows ? (
        <ShortcutTip align={align} hint={previousHint} label={previousLabel}>
          <IconButton
            accessibilityLabel={previousLabel}
            hitSlop={rtl ? rightIconHitSlop : leftIconHitSlop}
            icon={chevronIcon('previous', rtl)}
            iconColor={labelColor}
            iconSize={24}
            onPress={onPrev}
            style={styles.iconButton}
            testID={
              unit === 'month'
                ? 'react-native-paper-dates-docked-prev'
                : 'react-native-paper-dates-docked-year-prev'
            }
            {...shortcutAttrs(previousLabel, previousHint)}
          />
        </ShortcutTip>
      ) : null}
      <ShortcutTip
        key="menu"
        align={align}
        hint={chooseHint}
        label={chooseLabel}
      >
        {menuControl}
      </ShortcutTip>
      {showArrows ? (
        <ShortcutTip align={align} hint={nextHint} label={nextLabel}>
          <IconButton
            accessibilityLabel={nextLabel}
            hitSlop={rtl ? leftIconHitSlop : rightIconHitSlop}
            icon={chevronIcon('next', rtl)}
            iconColor={labelColor}
            iconSize={24}
            onPress={onNext}
            style={styles.iconButton}
            testID={
              unit === 'month'
                ? 'react-native-paper-dates-docked-next'
                : 'react-native-paper-dates-docked-year-next'
            }
            {...shortcutAttrs(nextLabel, nextHint)}
          />
        </ShortcutTip>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  action: {
    margin: 0,
    minWidth: 48,
  },
  actionContent: {
    minHeight: actionHeight,
  },
  actionLabel: {
    marginVertical: 0,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'flex-end',
    paddingBottom: actionPaddingBottom,
    paddingHorizontal: 12,
    paddingTop: actionPaddingTop,
  },
  card: {
    maxWidth: cardWidth,
    position: 'absolute',
  },
  clip: {
    overflow: 'hidden',
  },
  iconButton: {
    flexShrink: 0,
    height: iconButtonSize,
    margin: 0,
    width: iconButtonSize,
  },
  menuButton: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    height: menuButtonHeight,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: menuButtonPadding,
  },
  menuContent: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: menuIconGap,
    minWidth: 0,
  },
  menuLabel: {
    flexShrink: 1,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  menuLabelDisabled: {
    opacity: 0.38,
  },
  menuMonth: {
    alignItems: 'flex-start',
    flex: 1,
    justifyContent: 'center',
    paddingStart: menuLabelInset,
  },
  menuState: {
    ...StyleSheet.absoluteFill,
    borderRadius: menuButtonHeight / 2,
    overflow: 'hidden',
  },
  menuYear: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  scroll: {
    flexGrow: 0,
  },
  spacer: {
    flex: 1,
  },
  stepper: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    minWidth: 0,
  },
  toolbar: {
    alignItems: 'center',
    flexDirection: 'row',
    height: headerRowHeight,
    marginBottom: headerGap,
    marginTop: headerPaddingTop,
    zIndex: 1,
  },
  toolbarDay: {
    paddingHorizontal: dayHeaderInset,
  },
  toolbarMenu: {
    marginBottom: headerGap,
  },
  toolbarSide: {
    flexShrink: 1,
    maxWidth: '100%',
    minWidth: 0,
  },
})

export default memo(DatePickerDocked)
