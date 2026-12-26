import { memo, useMemo } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { useTheme } from 'react-native-paper'

import { dateTimeFormat } from '../shared/intl'
import { focusRingReach } from '../Time/timeUtils'
import { dayCellSize, daySize, showWeekDay } from './dateUtils'
import DayName from './DayName'
import type { DisableWeekDaysType } from './types'

export const dayNamesHeight = 48
export const dayNamesRingClearance =
  focusRingReach - (dayCellSize - daySize) / 2

function DayNames({
  backgroundColor,
  clearance = 0,
  disableWeekDays,
  height = dayNamesHeight,
  inGrid = false,
  locale,
  startWeekOnMonday,
}: {
  backgroundColor?: string
  clearance?: number
  disableWeekDays?: DisableWeekDaysType
  height?: number
  inGrid?: boolean
  locale: string | undefined
  startWeekOnMonday: boolean
}) {
  const theme = useTheme()

  const dayNames = useMemo(() => {
    const weekdays = [
      new Date(2020, 7, 2),
      new Date(2020, 7, 3),
      new Date(2020, 7, 4),
      new Date(2020, 7, 5),
      new Date(2020, 7, 6),
      new Date(2020, 7, 7),
      new Date(2020, 7, 8),
    ]
    if (startWeekOnMonday) {
      weekdays.push(weekdays.shift() as Date)
    }
    const narrow = dateTimeFormat(locale, { weekday: 'narrow' })
    const long = dateTimeFormat(locale, { weekday: 'long' })
    return weekdays.map((date) => ({
      label: narrow.format(date),
      name: long.format(date),
    }))
  }, [locale, startWeekOnMonday])

  return (
    <View
      aria-hidden={Platform.OS === 'web' && !inGrid ? true : undefined}
      pointerEvents="box-none"
      role="row"
      style={[
        styles.dayNames,
        {
          backgroundColor: backgroundColor ?? theme.colors.surfaceContainerHigh,
        },
        ...(height === dayNamesHeight && !clearance
          ? []
          : [{ height: height - clearance, paddingTop: clearance }]),
      ]}
    >
      {dayNames
        .filter((_, dayIndex) => showWeekDay(dayIndex, disableWeekDays))
        .map((dayName, i) => (
          <DayName
            key={`${dayName.label}_${i}`}
            label={dayName.label}
            name={dayName.name}
          />
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  dayNames: {
    alignItems: 'center',
    flexDirection: 'row',
    height: dayNamesHeight,
  },
})

export default memo(DayNames)
