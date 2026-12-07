import { act, render, within } from '@testing-library/react-native'
import { ScrollView, StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import DatePickerModalContent from '../../Date/DatePickerModalContent'

const mockMounts = { days: 0 }

jest.mock('../../Date/Day', () => {
  const actual = jest.requireActual('../../Date/Day')
  const { createElement, memo, useEffect } = require('react')
  const Counted = memo(function Counted(props: object) {
    'use no memo'
    useEffect(() => {
      mockMounts.days += 1
    }, [])
    return createElement(actual.default, props)
  })
  return { ...actual, __esModule: true, default: Counted }
})

it('settles a swipe without moving or remounting the month on screen', async () => {
  const view = await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { height: 844, width: 390, x: 0, y: 0 },
        insets: { bottom: 0, left: 0, right: 0, top: 0 },
      }}
    >
      <DatePickerModalContent
        date={new Date(2026, 4, 6)}
        initialLayout={{ height: 360, width: 390 }}
        locale="en"
        mode="single"
        onConfirm={() => null}
        onDismiss={() => null}
      />
    </SafeAreaProvider>
  )
  const initial = mockMounts.days
  const pager = view.container.queryAll(
    (node) => node.props.pagingEnabled === true
  )[0]
  const scrollTo = ScrollView.prototype.scrollTo as jest.Mock
  const pageAt = (x: number) =>
    view.container.queryAll(
      (node) =>
        typeof node.type === 'string' &&
        StyleSheet.flatten(node.props.style)?.left === x
    )[0]
  const startX = pager.props.contentOffset.x

  for (const [swipe, month] of [5, 6, 7].entries()) {
    const x = startX + (swipe + 1) * 390
    const page = pageAt(x)
    expect(
      within(page).getByTestId(`react-native-paper-dates-day-2026-${month}-15`)
    ).toBeTruthy()
    mockMounts.days = 0
    scrollTo.mockClear()
    await act(() => {
      pager.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x, y: 0 } },
      })
    })
    expect(pageAt(x)).toBe(page)
    expect(scrollTo).not.toHaveBeenCalled()
    expect(mockMounts.days).toBeGreaterThan(0)
    expect(mockMounts.days).toBeLessThan(initial / 2)
  }
})
