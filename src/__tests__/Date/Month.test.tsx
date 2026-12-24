import { render, within } from '@testing-library/react-native'
import { Platform, StyleSheet } from 'react-native'

import {
  dayCellSize,
  getInitialIndex,
  getStartAtIndex,
  maxWeekRows,
} from '../../Date/dateUtils'
import Month from '../../Date/Month'
import {
  getMonthHeight,
  getVerticalListMetrics,
  getVerticalMonthsOffset,
  horizontalMonthScrolls,
  horizontalWeekHeight,
  monthWeekCount,
} from '../../Date/monthLayout'
import { getMaxIndex, getMinIndex } from '../../Date/SwiperUtils'

function bars(screen: { container: { queryAll: Function } }, color: string) {
  return screen.container.queryAll((node: { props: { style?: unknown } }) => {
    const style = StyleSheet.flatten(
      node.props.style as Parameters<typeof StyleSheet.flatten>[0]
    )
    return style?.backgroundColor === color
  })
}

const defaultProps = {
  index: getStartAtIndex(),
  locale: 'en',
  onPressDate: () => null,
  onPressYear: () => null,
  primaryColor: '#000',
  roundness: 4,
  selectColor: '#ccc',
  selectingYear: false,
  startWeekOnMonday: false,
}

it.each([
  { props: { date: new Date(2026, 1, 15) }, reason: 'selected', tabbable: 15 },
  { props: { date: new Date(2026, 0, 15) }, reason: 'first', tabbable: 1 },
  {
    props: {
      date: undefined,
      disableWeekDays: [0, 1],
      validRange: { disabledDates: [new Date(2026, 1, 3)] },
    },
    reason: 'first enabled',
    tabbable: 4,
  },
  {
    props: {
      date: new Date(2026, 1, 2),
      validRange: { startDate: new Date(2026, 1, 10) },
    },
    reason: 'first enabled',
    tabbable: 10,
  },
])(
  'keeps only the $reason day $tabbable tabbable on web',
  async ({ props, tabbable }) => {
    const previousOS = Platform.OS
    Platform.OS = 'web'
    try {
      const screen = await render(
        <Month
          {...defaultProps}
          {...props}
          index={getInitialIndex(new Date(2026, 1, 1))}
          mode="single"
          scrollMode="horizontal"
        />
      )
      const tabbableDays = screen
        .getAllByTestId(/react-native-paper-dates-day-/)
        .filter((day) => day.props.tabIndex === 0)
        .map((day) => day.props.testID)
      expect(tabbableDays).toEqual([
        `react-native-paper-dates-day-2026-1-${tabbable}`,
      ])
    } finally {
      Platform.OS = previousOS
    }
  }
)

it('keeps a horizontal month the same height for five and six week rows', async () => {
  const april = getInitialIndex(new Date(2026, 3, 1))
  const may = getInitialIndex(new Date(2026, 4, 1))
  expect(monthWeekCount(april, false)).toBe(5)
  expect(monthWeekCount(may, false)).toBe(6)
  expect(getMonthHeight('horizontal', april, false)).toBe(
    getMonthHeight('horizontal', may, false)
  )
  expect(horizontalWeekHeight(0)).toBe(dayCellSize)
  expect(horizontalWeekHeight(dayCellSize * maxWeekRows)).toBe(dayCellSize)
  expect(horizontalWeekHeight(243) * maxWeekRows).toBeLessThanOrEqual(243)

  const aprilMonth = await render(
    <Month
      {...defaultProps}
      date={new Date(2026, 3, 15)}
      index={april}
      mode="single"
      scrollMode="horizontal"
    />
  )
  const mayMonth = await render(
    <Month
      {...defaultProps}
      date={new Date(2026, 4, 15)}
      index={may}
      mode="single"
      scrollMode="horizontal"
    />
  )

  const aprilDays = aprilMonth.getByTestId(
    'react-native-paper-dates-month-days-scroll'
  )
  const mayDays = mayMonth.getByTestId(
    'react-native-paper-dates-month-days-scroll'
  )
  expect(StyleSheet.flatten(aprilDays.props.style)).toEqual(
    StyleSheet.flatten(mayDays.props.style)
  )
  expect(StyleSheet.flatten(aprilDays.props.style)).toMatchObject({
    flexBasis: dayCellSize * maxWeekRows,
    maxHeight: dayCellSize * maxWeekRows,
  })
  expect(aprilDays.props.children).toHaveLength(maxWeekRows)
  expect(mayDays.props.children).toHaveLength(maxWeekRows)
  expect(
    aprilMonth.getByTestId('react-native-paper-dates-day-2026-4-3')
  ).toBeTruthy()
})

it('keeps the month title outside the day grid in single mode', async () => {
  const { getByTestId, getByText } = await render(
    <Month
      {...defaultProps}
      date={new Date('2025-01-15')}
      mode="single"
      scrollMode="horizontal"
    />
  )

  const daysScroll = getByTestId('react-native-paper-dates-month-days-scroll')
  const monthTitle = getByText(/^[A-Za-z]+ \d{4}$/)

  expect(monthTitle).toBeTruthy()
  expect(within(daysScroll).queryByText(/^[A-Za-z]+ \d{4}$/)).toBeNull()
  expect(within(daysScroll).getByText('15')).toBeTruthy()
})

it('does not draw a range span when the start and end are the same day', async () => {
  const selectColor = '#cfe8ff'
  const index = getInitialIndex(new Date(2026, 10, 10))
  const sameDay = await render(
    <Month
      {...defaultProps}
      endDate={new Date(2026, 10, 10, 23, 59, 59)}
      index={index}
      mode="range"
      scrollMode="vertical"
      selectColor={selectColor}
      startDate={new Date(2026, 10, 10)}
    />
  )
  expect(bars(sameDay, selectColor)).toHaveLength(0)

  const span = await render(
    <Month
      {...defaultProps}
      endDate={new Date(2026, 10, 20, 23, 59, 59)}
      index={index}
      mode="range"
      scrollMode="vertical"
      selectColor={selectColor}
      startDate={new Date(2026, 10, 10)}
    />
  )
  expect(bars(span, selectColor).length).toBeGreaterThan(0)
})

it('labels the start, end, and in-range days of a range selection', async () => {
  const index = getInitialIndex(new Date(2026, 10, 10))
  const { getByTestId } = await render(
    <Month
      {...defaultProps}
      endDate={new Date(2026, 10, 20, 23, 59, 59)}
      index={index}
      mode="range"
      scrollMode="vertical"
      startDate={new Date(2026, 10, 10)}
    />
  )

  expect(
    getByTestId('react-native-paper-dates-day-2026-10-10').props
      .accessibilityLabel
  ).toContain('Start date')
  expect(
    getByTestId('react-native-paper-dates-day-2026-10-20').props
      .accessibilityLabel
  ).toContain('End date')
  expect(
    getByTestId('react-native-paper-dates-day-2026-10-15').props
      .accessibilityLabel
  ).toContain('In selected range')
  expect(
    getByTestId('react-native-paper-dates-day-2026-10-9').props
      .accessibilityLabel
  ).not.toContain('In selected range')

  const sameDay = await render(
    <Month
      {...defaultProps}
      endDate={new Date(2026, 10, 10, 23, 59, 59)}
      index={index}
      mode="range"
      scrollMode="vertical"
      startDate={new Date(2026, 10, 10)}
    />
  )
  const label = sameDay.getByTestId('react-native-paper-dates-day-2026-10-10')
    .props.accessibilityLabel
  expect(label).toContain('Start date')
  expect(label).toContain('End date')
})

it('does not wrap day numbers in a scroll view in vertical mode', async () => {
  const { queryByTestId } = await render(
    <Month
      {...defaultProps}
      endDate={new Date('2025-01-20')}
      mode="range"
      scrollMode="vertical"
      startDate={new Date('2025-01-10')}
    />
  )
  expect(queryByTestId('react-native-paper-dates-month-days-scroll')).toBeNull()
})

it('keeps vertical months on one continuous scroll', () => {
  const endYear = 2022
  const startYear = 2020
  const max = getMaxIndex(startYear, endYear)
  const min = getMinIndex(startYear, endYear)
  const { height, origin } = getVerticalListMetrics(
    min,
    max,
    false,
    startYear,
    endYear
  )
  let cursor = origin
  for (let index = min; index <= max; index += 1) {
    expect(getVerticalMonthsOffset(index, false, startYear, endYear)).toBe(
      cursor
    )
    cursor += getMonthHeight('vertical', index, false, startYear, endYear)
  }
  expect(cursor - origin).toBe(height)
})

it('falls back when a month index is outside the cached layout', async () => {
  expect(horizontalMonthScrolls(120)).toEqual(expect.any(Boolean))
  expect(getMonthHeight('vertical', 10000, false, 2020, 2021)).toBeGreaterThan(
    0
  )

  const { getAllByText } = await render(
    <Month
      {...defaultProps}
      date={new Date(2020, 0, 1)}
      endYear={2021}
      index={-1}
      mode="single"
      scrollMode="horizontal"
      startYear={2020}
    />
  )
  expect(getAllByText('1').length).toBeGreaterThan(0)
})
