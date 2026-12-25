import { memo } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { IconButton } from 'react-native-paper'

import { chevronIcon, useIsRtl } from '../shared/rtl'
import ShortcutTip, { shortcutAttrs } from '../shared/ShortcutTip'
import { sharedStyles } from '../shared/styles'
import { getTranslation } from '../translations/utils'
import DayNames, { dayNamesHeight, dayNamesRingClearance } from './DayNames'
import type { DisableWeekDaysType } from './types'
import { centerIconOnLastWeekday } from './weekdayColumns'

export const calendarArrowSize = 48
const buttonContainerHeight = calendarArrowSize
export const calendarControlInset = 4
export const calendarControlHeight = calendarControlInset + calendarArrowSize
const overlayScrollbarWidth = 15

let cachedLayoutScrollbarWidth: number | undefined

export function getCalendarHeaderHeight(scrollMode: 'horizontal' | 'vertical') {
  if (scrollMode === 'horizontal') {
    return calendarControlInset + buttonContainerHeight + dayNamesHeight
  }
  return dayNamesHeight
}

export function layoutScrollbarWidth(): number {
  if (cachedLayoutScrollbarWidth !== undefined) {
    return cachedLayoutScrollbarWidth
  }
  if (typeof document === 'undefined' || !document.body) {
    return 0
  }
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll;visibility:hidden'
  document.body.appendChild(probe)
  const width = probe.offsetWidth - probe.clientWidth
  probe.remove()
  return (cachedLayoutScrollbarWidth = width > 0 ? width : 0)
}

export function overlayScrollbarPadding(): number {
  return layoutScrollbarWidth() > 0 ? 0 : overlayScrollbarWidth
}

export function weekdayScrollbarInset(): number {
  const measured = layoutScrollbarWidth()
  return measured > 0 ? measured : overlayScrollbarWidth
}

function CalendarHeader({
  disableWeekDays,
  endInset = 0,
  locale,
  menuOpen = false,
  onNext,
  onPrev,
  scrollMode,
  startWeekOnMonday,
}: {
  disableWeekDays?: DisableWeekDaysType
  endInset?: number
  locale: string | undefined
  menuOpen?: boolean
  onNext: () => void
  onPrev: () => void
  scrollMode: 'horizontal' | 'vertical'
  startWeekOnMonday: boolean
}) {
  const isHorizontal = scrollMode === 'horizontal'
  const nextHint = getTranslation(locale, 'nextMonthHint', 'Page Down')
  const nextLabel = getTranslation(locale, 'nextMonth', 'Next month')
  const previousHint = getTranslation(locale, 'previousMonthHint', 'Page Up')
  const previousLabel = getTranslation(
    locale,
    'previousMonth',
    'Previous month'
  )
  const rtl = useIsRtl()

  return (
    <View
      pointerEvents={'box-none'}
      style={
        isHorizontal || endInset
          ? [
              styles.datePickerHeader,
              isHorizontal ? { top: calendarControlInset } : null,
              endInset ? { end: endInset } : null,
            ]
          : styles.datePickerHeader
      }
    >
      {isHorizontal ? (
        <View
          pointerEvents={'box-none'}
          style={[
            styles.buttonContainer,
            Platform.OS === 'web' ? styles.buttonContainerOnTop : null,
          ]}
        >
          <View pointerEvents={'box-none'} style={sharedStyles.root} />
          {menuOpen ? null : (
            <View
              style={[
                styles.arrowGroup,
                centerIconOnLastWeekday(rtl, disableWeekDays),
              ]}
            >
              <ShortcutTip
                align="end"
                hint={previousHint}
                label={previousLabel}
              >
                <IconButton
                  accessibilityLabel={previousLabel}
                  icon={chevronIcon('previous', rtl)}
                  iconSize={24}
                  onPress={onPrev}
                  style={styles.arrowButton}
                  testID="react-native-paper-dates-prev-month"
                  {...shortcutAttrs(previousLabel, previousHint)}
                />
              </ShortcutTip>
              <ShortcutTip align="end" hint={nextHint} label={nextLabel}>
                <IconButton
                  accessibilityLabel={nextLabel}
                  icon={chevronIcon('next', rtl)}
                  iconSize={24}
                  onPress={onNext}
                  style={styles.arrowButton}
                  testID="react-native-paper-dates-next-month"
                  {...shortcutAttrs(nextLabel, nextHint)}
                />
              </ShortcutTip>
            </View>
          )}
        </View>
      ) : null}
      <DayNames
        clearance={isHorizontal ? dayNamesRingClearance : 0}
        disableWeekDays={disableWeekDays}
        locale={locale}
        startWeekOnMonday={startWeekOnMonday}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  arrowButton: {
    height: 48,
    margin: 0,
    width: 48,
  },
  arrowGroup: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  buttonContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    height: buttonContainerHeight,
  },
  buttonContainerOnTop: {
    zIndex: 1,
  },
  datePickerHeader: {
    end: 0,
    position: 'absolute',
    start: 0,
    top: 0,
    zIndex: 10,
  },
})

export default memo(CalendarHeader)
