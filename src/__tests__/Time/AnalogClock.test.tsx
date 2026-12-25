import { act, fireEvent, render } from '@testing-library/react-native'

import AnalogClock from '../../Time/AnalogClock'
import AnalogClockHours from '../../Time/AnalogClockHours'
import { installDateKeyListener } from '../../testUtils'
import en from '../../translations/en'
import { registerTranslation } from '../../translations/utils'

registerTranslation('en', en)

it('rotates the dial with the arrow keys', async () => {
  const onChange = jest.fn()
  const keys = installDateKeyListener()
  try {
    const screen = await render(
      <AnalogClock
        focused="hours"
        hours={22}
        is24Hour
        minutes={58}
        onChange={onChange}
      />
    )
    await act(() => {
      screen.getByTestId('react-native-paper-dates-clock').props.onFocus?.({
        nativeEvent: { target: null },
      })
    })
    await keys.press('ArrowRight')
    expect(onChange).toHaveBeenCalledWith({ hours: 23, minutes: 58 })
    onChange.mockClear()
    await keys.press('ArrowLeft')
    expect(onChange).toHaveBeenCalledWith({ hours: 21, minutes: 58 })
    onChange.mockClear()

    const minutes = await render(
      <AnalogClock
        focused="minutes"
        hours={22}
        is24Hour
        minutes={58}
        onChange={onChange}
      />
    )
    await act(() => {
      minutes.getByTestId('react-native-paper-dates-clock').props.onFocus?.({
        nativeEvent: { target: null },
      })
    })
    await keys.press('ArrowDown')
    expect(onChange).toHaveBeenCalledWith({ hours: 22, minutes: 59 })
  } finally {
    keys.restore()
  }
})

it('says Hour 23 without a total on the 24-hour dial', async () => {
  const screen = await render(<AnalogClockHours hours={23} is24Hour />)
  expect(screen.getByLabelText('Hour 23')).toBeTruthy()
  expect(screen.queryByLabelText('Hour 23 of 24')).toBeNull()
  expect(screen.getByLabelText('Hour 0')).toBeTruthy()
})

it('keeps Hour of 12 wording on the 12-hour dial', async () => {
  const screen = await render(<AnalogClockHours hours={11} is24Hour={false} />)
  expect(screen.getByLabelText('Hour 11 of 12')).toBeTruthy()
})

it('keeps hour selection stable when onChange is a new function', async () => {
  type MemoComponent = {
    type: (props: never) => unknown
  }
  const hoursFace = AnalogClockHours as unknown as MemoComponent
  const inner = hoursFace.type
  let renders = 0
  hoursFace.type = ((props: never) => {
    renders += 1
    return inner(props)
  }) as MemoComponent['type']

  try {
    const first = jest.fn()
    const screen = await render(
      <AnalogClock
        focused="hours"
        hours={10}
        is24Hour
        minutes={0}
        onChange={first}
      />
    )
    await fireEvent(screen.getByLabelText('Hour 3'), 'accessibilityAction', {
      nativeEvent: { actionName: 'activate' },
    })
    expect(first).toHaveBeenCalledWith({
      focused: 'minutes',
      hours: 3,
      minutes: 0,
    })

    renders = 0
    const second = jest.fn()
    await screen.rerender(
      <AnalogClock
        focused="hours"
        hours={10}
        is24Hour
        minutes={0}
        onChange={second}
      />
    )
    expect(renders).toBe(0)

    await fireEvent(screen.getByLabelText('Hour 4'), 'accessibilityAction', {
      nativeEvent: { actionName: 'activate' },
    })
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledWith({
      focused: 'minutes',
      hours: 4,
      minutes: 0,
    })
  } finally {
    hoursFace.type = inner
  }
})

it('moves on to the minutes when Enter accepts the hour', async () => {
  const onAdvance = jest.fn()
  const onChange = jest.fn()
  const keys = installDateKeyListener()
  try {
    const screen = await render(
      <AnalogClock
        focused="hours"
        hours={9}
        is24Hour={false}
        minutes={30}
        onAdvance={onAdvance}
        onChange={onChange}
      />
    )
    await fireEvent(
      screen.getByTestId('react-native-paper-dates-clock'),
      'focus',
      { nativeEvent: { target: null } }
    )
    await keys.press('Enter')
    expect(onChange).toHaveBeenCalledWith({
      focused: 'minutes',
      hours: 9,
      minutes: 30,
    })
    expect(onAdvance).toHaveBeenCalledTimes(1)
  } finally {
    keys.restore()
  }
})
