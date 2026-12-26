import { fireEvent, render } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'

import TimePicker, { TimePickerView } from '../../Time/TimePicker'
import { scrollFieldHeight, scrollItemHeight } from '../../Time/timeUtils'
import TimePickerModal from '../../Time/TimePickerModal'
import en from '../../translations/en'
import { registerTranslation } from '../../translations/utils'

registerTranslation('en', en)

it('follows a later hours value onto PM', async () => {
  const view = await render(
    <TimePicker
      focused="hours"
      hours={8}
      inputType="keyboard"
      locale="en"
      minutes={0}
      onChange={() => null}
      onFocusInput={() => null}
      use24HourClock={false}
    />
  )
  expect(view.getByLabelText('AM')).toHaveProp(
    'accessibilityState',
    expect.objectContaining({ selected: true })
  )

  await view.rerender(
    <TimePicker
      focused="hours"
      hours={15}
      inputType="keyboard"
      locale="en"
      minutes={0}
      onChange={() => null}
      onFocusInput={() => null}
      use24HourClock={false}
    />
  )
  expect(view.getByLabelText('PM')).toHaveProp(
    'accessibilityState',
    expect.objectContaining({ selected: true })
  )
})

it.each([
  { expected: 0, hours: 11, period: 'AM' },
  { expected: 12, hours: 23, period: 'PM' },
])(
  'keeps $period when 12 is typed, pressed, or stepped to',
  async ({ expected, hours }) => {
    const onChange = jest.fn()
    const props = {
      focused: 'hours' as const,
      hours,
      locale: 'en',
      minutes: 10,
      onChange,
      onFocusInput: () => null,
      use24HourClock: false,
    }

    const typed = await render(<TimePicker {...props} inputType="keyboard" />)
    await fireEvent.changeText(typed.getByLabelText('Hour'), '12')

    const dial = await render(<TimePickerView {...props} inputType="picker" />)
    await fireEvent(
      dial.getByLabelText('Hour 12 of 12'),
      'accessibilityAction',
      { nativeEvent: { actionName: 'activate' } }
    )
    await fireEvent(
      dial.getByTestId('react-native-paper-dates-clock'),
      'accessibilityAction',
      { nativeEvent: { actionName: 'increment' } }
    )

    const wheel = await render(<TimePicker {...props} inputType="scroll" />)
    await fireEvent(
      wheel.getByTestId('time-scroll-hours-control'),
      'accessibilityAction',
      { nativeEvent: { actionName: 'increment' } }
    )

    expect(onChange.mock.calls.map(([next]) => next.hours)).toEqual(
      Array(4).fill(expected)
    )
  }
)

it('shows a consumer error on the scroll wheels', async () => {
  const screen = await render(
    <TimePicker
      error
      errorText="Choose a time from 9:00 AM"
      focused="hours"
      hours={8}
      inputType="scroll"
      locale="en"
      minutes={0}
      onChange={() => null}
      onFocusInput={() => null}
    />
  )

  expect(screen.getByText('Choose a time from 9:00 AM')).toBeTruthy()
  expect(screen.getByTestId('time-scroll-hours-control')).toHaveProp(
    'aria-invalid',
    true
  )
  expect(screen.getByTestId('time-scroll-hours-control')).toHaveStyle({
    height: 120,
    width: 100,
  })
  expect(
    StyleSheet.flatten(
      screen.getByTestId('time-scroll-hours', { includeHiddenElements: true })
        .props.contentContainerStyle
    ).paddingVertical
  ).toBe((scrollFieldHeight - scrollItemHeight) / 2)
  expect(screen.getByTestId('time-scroll-minutes-control')).toHaveProp(
    'aria-invalid',
    true
  )
  expect(screen.getByTestId('time-scroll-minutes-control')).toHaveStyle({
    height: 120,
    width: 100,
  })
  expect(screen.getByRole('radio', { name: 'AM' })).toHaveProp(
    'aria-invalid',
    true
  )
})

it('shows a consumer error on the dial fields', async () => {
  const screen = await render(
    <TimePickerView
      error
      errorText="Choose a time from 9:00 AM"
      focused="hours"
      hours={8}
      inputType="picker"
      locale="en"
      minutes={0}
      onChange={() => null}
      onFocusInput={() => null}
    />
  )

  expect(screen.getByText('Choose a time from 9:00 AM')).toBeTruthy()
  expect(screen.getByLabelText('Hour')).toHaveProp('aria-invalid', true)
})

it('does not render the dial and falls back to scroll when inputType is picker', async () => {
  const screen = await render(
    <TimePicker
      focused="hours"
      hours={8}
      // @ts-expect-error picker is not a valid inline input type
      inputType="picker"
      locale="en"
      minutes={0}
      onChange={() => null}
      onFocusInput={() => null}
    />
  )

  expect(
    screen.getByTestId('time-scroll-hours', { includeHiddenElements: true })
  ).toBeTruthy()
  expect(screen.queryByTestId('react-native-paper-dates-clock')).toBeNull()
})

it('keeps the dial in TimePickerModal and toggles to keyboard and back', async () => {
  const modal = await render(
    <TimePickerModal
      hours={9}
      locale="en"
      minutes={45}
      onConfirm={() => null}
      onDismiss={() => null}
      visible
    />
  )

  expect(modal.getByTestId('react-native-paper-dates-clock')).toBeTruthy()
  await fireEvent.press(modal.getByLabelText('Toggle input picker'))
  expect(modal.queryByTestId('react-native-paper-dates-clock')).toBeNull()
  expect(modal.getByLabelText('Hour')).toBeTruthy()
  await fireEvent.press(modal.getByLabelText('Toggle dial picker'))
  expect(modal.getByTestId('react-native-paper-dates-clock')).toBeTruthy()
})

it('drops a cancelled time and reopens on the hour', async () => {
  const onConfirm = jest.fn()
  const modal = (visible: boolean) => (
    <TimePickerModal
      hours={9}
      locale="en"
      minutes={45}
      onConfirm={onConfirm}
      onDismiss={() => null}
      use24HourClock
      visible={visible}
    />
  )
  const screen = await render(modal(true))
  await fireEvent.press(screen.getByLabelText('Minute'))
  await fireEvent.press(screen.getByLabelText('Minute 10 of 60'))

  await screen.rerender(modal(false))
  await screen.rerender(modal(true))

  expect(screen.getByLabelText('Hour')).toHaveProp(
    'accessibilityState',
    expect.objectContaining({ selected: true })
  )
  await fireEvent.press(screen.getByText('OK'))
  expect(onConfirm).toHaveBeenCalledWith({ hours: 9, minutes: 45 })
})
