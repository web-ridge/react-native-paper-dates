import { Platform } from 'react-native'

import DatePickerDocked from '../Date/DatePickerDocked'
import SelectionMenuItem from '../Date/SelectionMenuItem'
import YearPicker from '../Date/YearPicker'
import TimePicker, { TimePickerView } from '../Time/TimePicker'
import { type PressableInstance, render } from '../testUtils'

const previousOS = Platform.OS

afterEach(() => {
  Platform.OS = previousOS
})

function aria(node: PressableInstance, name: string) {
  let fiber = node.unstable_fiber ?? null
  for (let depth = 0; fiber && depth < 8; depth += 1, fiber = fiber.return) {
    const value = fiber.memoizedProps?.[name]
    if (value !== undefined) return value
  }
  return undefined
}

function docked() {
  return render(
    <DatePickerDocked
      anchor={{ height: 56, width: 320, x: 24, y: 80 }}
      date={new Date(2025, 0, 15)}
      locale="en"
      onConfirm={() => null}
      onDismiss={() => null}
      visible
    />
  )
}

const timeProps = {
  focused: 'hours' as const,
  hours: 9,
  locale: 'en',
  minutes: 45,
  onChange: () => null,
  onFocusInput: () => null,
  use24HourClock: false,
}

it('marks the selected day, year, and menu item as pressed and the dial hour as a slider on web', async () => {
  Platform.OS = 'web'
  const calendar = await docked()
  const day = (id: string) =>
    calendar.getByTestId(`react-native-paper-dates-day-${id}`)
  expect(aria(day('2025-0-15'), 'aria-pressed')).toBe(true)
  expect(aria(day('2025-0-16'), 'aria-pressed')).toBe(false)

  const years = await render(
    <YearPicker
      endYear={2026}
      onClose={() => null}
      onPressYear={() => null}
      selectedYear={2025}
      selectingYear
      startYear={2024}
    />
  )
  expect(aria(years.getByLabelText('2025'), 'aria-pressed')).toBe(true)
  expect(aria(years.getByLabelText('2026'), 'aria-pressed')).toBe(false)

  const item = await render(
    <SelectionMenuItem label="May" onPress={() => null} selected />
  )
  expect(aria(item.getByLabelText('May'), 'aria-pressed')).toBe(true)

  const dial = await render(
    <TimePickerView {...timeProps} inputType="picker" />
  )
  const clock = dial.getByTestId('react-native-paper-dates-clock')
  expect(aria(clock, 'aria-valuenow')).toBe(9)
  expect(aria(clock, 'aria-valuemax')).toBe(12)
})

it('exposes expanded, checked and slider values to web and native', async () => {
  const calendar = await docked()
  const month = calendar.getByTestId('react-native-paper-dates-docked-month')
  expect(aria(month, 'aria-expanded')).toBe(false)
  expect(month).toBeCollapsed()

  const scroll = await render(<TimePicker {...timeProps} inputType="scroll" />)
  const am = scroll.getByRole('radio', { name: 'AM' })
  expect(aria(am, 'aria-checked')).toBe(true)
  expect(am).toBeChecked()
  expect(am).toBeSelected()

  const wheel = scroll.getByTestId('time-scroll-minutes-control')
  expect(aria(wheel, 'aria-valuenow')).toBe(45)
  expect(aria(wheel, 'aria-valuetext')).toBe('45')
  expect(wheel).toHaveAccessibilityValue({
    max: 59,
    min: 0,
    now: 45,
    text: '45',
  })
})

it('leaves aria-pressed off native controls', async () => {
  const calendar = await docked()
  const day = calendar.getByTestId('react-native-paper-dates-day-2025-0-15')
  expect(aria(day, 'aria-pressed')).toBeUndefined()
  expect(day).toBeSelected()
})
