import type { DimensionValue, ViewStyle } from 'react-native'

import { showWeekDay } from './dateUtils'
import type { DisableWeekDaysType } from './types'

export const compactTextButtonPadding = 8
export const iconButtonPadding = 8
const iconButtonSize = 24 + 2 * iconButtonPadding
const letterHalfWidth = 4
export const weekdaySpanOvershoot: ViewStyle = {
  marginHorizontal: -letterHalfWidth,
}

export function alignIconToFirstWeekday(
  rtl: boolean,
  disableWeekDays?: DisableWeekDaysType
): ViewStyle {
  return alignToFirstColumn(
    rtl,
    disableWeekDays,
    letterHalfWidth + iconButtonPadding
  )
}

export function alignTextToFirstWeekday(
  rtl: boolean,
  disableWeekDays?: DisableWeekDaysType,
  contentInset = 0
): ViewStyle {
  return alignToFirstColumn(
    rtl,
    disableWeekDays,
    letterHalfWidth + contentInset
  )
}

export function alignTextToLastWeekday(
  rtl: boolean,
  disableWeekDays?: DisableWeekDaysType
): ViewStyle {
  return alignToLastColumn(
    rtl,
    disableWeekDays,
    letterHalfWidth + compactTextButtonPadding
  )
}

function alignToFirstColumn(
  rtl: boolean,
  disableWeekDays: DisableWeekDaysType | undefined,
  nudge: number
): ViewStyle {
  return {
    marginStart: columnCentreInset(disableWeekDays),
    transform: [{ translateX: rtl ? nudge : -nudge }],
  }
}

function alignToLastColumn(
  rtl: boolean,
  disableWeekDays: DisableWeekDaysType | undefined,
  nudge: number
): ViewStyle {
  return {
    marginEnd: columnCentreInset(disableWeekDays),
    transform: [{ translateX: rtl ? -nudge : nudge }],
  }
}

export function centerIconOnLastWeekday(
  rtl: boolean,
  disableWeekDays?: DisableWeekDaysType
): ViewStyle {
  return alignToLastColumn(rtl, disableWeekDays, iconButtonSize / 2)
}

function columnCentreInset(
  disableWeekDays: DisableWeekDaysType | undefined
): DimensionValue {
  const visibleColumns = [0, 1, 2, 3, 4, 5, 6].filter((dayIndex) =>
    showWeekDay(dayIndex, disableWeekDays)
  ).length
  return `${50 / (visibleColumns || 7)}%`
}

export function weekdaySpan(disableWeekDays?: DisableWeekDaysType): ViewStyle {
  const inset = columnCentreInset(disableWeekDays)
  return { marginEnd: inset, marginStart: inset }
}
