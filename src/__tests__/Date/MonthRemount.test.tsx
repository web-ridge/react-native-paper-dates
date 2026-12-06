import { act, render } from '@testing-library/react-native'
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

it('keeps the months already on screen mounted when a swipe settles', async () => {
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

  for (let swipe = 0; swipe < 3; swipe += 1) {
    mockMounts.days = 0
    await act(() => {
      pager.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: 780, y: 0 } },
      })
    })
    expect(mockMounts.days).toBeGreaterThan(0)
    expect(mockMounts.days).toBeLessThan(initial / 2)
  }
})
