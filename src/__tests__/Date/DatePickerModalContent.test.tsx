import { act, fireEvent, render } from '@testing-library/react-native'
import { Dimensions, StyleSheet, TextInput } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import DatePickerInputForm from '../../Date/DatePickerInputForm'
import DatePickerModalContent from '../../Date/DatePickerModalContent'
import { installDateKeyListener, pressTestId } from '../../testUtils'

it('sizes the calendar header to 120dp, or 128dp for a range', async () => {
  const metrics = {
    frame: { height: 1366, width: 1024, x: 0, y: 0 },
    insets: { bottom: 0, left: 0, right: 0, top: 0 },
  }
  const single = await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <DatePickerModalContent
        date={new Date(2026, 10, 16)}
        locale="en"
        mode="single"
        onConfirm={() => null}
        onDismiss={() => null}
      />
    </SafeAreaProvider>
  )
  expect(single.getByText('Select date').parent?.parent).toHaveStyle({
    minHeight: 120,
  })

  const range = await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <DatePickerModalContent
        endDate={undefined}
        locale="en"
        mode="range"
        onConfirm={() => null}
        onDismiss={() => null}
        startDate={new Date(2026, 10, 16)}
      />
    </SafeAreaProvider>
  )
  expect(range.getByText('Select period').parent?.parent).toHaveStyle({
    minHeight: 128,
  })
})

it('does not confirm a range that starts and ends on the same day', async () => {
  const saved = Dimensions.get('window')
  await act(async () => {
    Dimensions.set({
      screen: { fontScale: 1, height: 844, scale: 2, width: 390 },
      window: { fontScale: 1, height: 844, scale: 2, width: 390 },
    })
  })
  const metrics = {
    frame: { height: 844, width: 390, x: 0, y: 0 },
    insets: { bottom: 0, left: 0, right: 0, top: 0 },
  }
  try {
    const onConfirm = jest.fn()
    const screen = await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <DatePickerModalContent
          endDate={new Date(2026, 10, 10, 23, 59, 59)}
          locale="en"
          mode="range"
          onConfirm={onConfirm}
          onDismiss={() => null}
          startDate={new Date(2026, 10, 10)}
        />
      </SafeAreaProvider>
    )
    const save = screen.getByTestId('react-native-paper-dates-save')
    expect(save).toBeDisabled()
    await pressTestId(screen, 'react-native-paper-dates-save')
    expect(onConfirm).not.toHaveBeenCalled()
  } finally {
    await act(async () => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})

it('disables save when a typed range starts and ends on the same day', async () => {
  const onConfirm = jest.fn()
  const screen = await render(
    <DatePickerInputForm
      endDate={new Date(2026, 10, 10, 23, 59, 59)}
      locale="en"
      mode="range"
      onChange={() => null}
      onConfirm={onConfirm}
      onDismiss={() => null}
      onRequestCalendar={() => null}
      startDate={new Date(2026, 10, 10)}
    />
  )
  expect(
    screen.getByTestId('react-native-paper-dates-modal-input-confirm')
  ).toBeDisabled()
  await pressTestId(screen, 'react-native-paper-dates-modal-input-confirm')
  expect(onConfirm).not.toHaveBeenCalled()
})

it('shows the shared date input form for a single date and a range', async () => {
  const saved = Dimensions.get('window')
  await act(async () => {
    Dimensions.set({
      screen: { fontScale: 1, height: 844, scale: 2, width: 390 },
      window: { fontScale: 1, height: 844, scale: 2, width: 390 },
    })
  })
  const metrics = {
    frame: { height: 844, width: 390, x: 0, y: 0 },
    insets: { bottom: 0, left: 0, right: 0, top: 0 },
  }
  try {
    const single = await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <DatePickerModalContent
          displayMode="input"
          locale="en"
          mode="single"
          onConfirm={() => null}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )
    expect(single.getByText('Enter date')).toBeTruthy()
    expect(single.getByLabelText('Date')).toBeTruthy()
    expect(single.getByTestId('react-native-paper-dates-close')).toBeTruthy()
    expect(single.getByTestId('react-native-paper-dates-save')).toBeTruthy()
    await pressTestId(single, 'react-native-paper-dates-modal-input-calendar')
    expect(
      single.getByTestId('react-native-paper-dates-toggle-edit')
    ).toBeTruthy()

    const range = await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <DatePickerModalContent
          displayMode="input"
          endDate={undefined}
          locale="en"
          mode="range"
          onConfirm={() => null}
          onDismiss={() => null}
          startDate={undefined}
        />
      </SafeAreaProvider>
    )
    expect(range.getByText('Enter dates')).toBeTruthy()
    expect(range.getByText('Start date – End date')).toBeTruthy()
    expect(range.getByLabelText('Start date')).toBeTruthy()
    expect(range.getByLabelText('End date')).toBeTruthy()
    expect(range.getByTestId('react-native-paper-dates-save')).toBeTruthy()
  } finally {
    await act(async () => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})

it('lets the year selector fill the phone sheet', async () => {
  const saved = Dimensions.get('window')
  const metrics = {
    frame: { height: 844, width: 390, x: 0, y: 0 },
    insets: { bottom: 34, left: 0, right: 0, top: 47 },
  }
  const renderAt = (width: number, height: number) =>
    render(
      <SafeAreaProvider
        initialMetrics={{
          ...metrics,
          frame: { height, width, x: 0, y: 0 },
        }}
      >
        <DatePickerModalContent
          date={new Date(2026, 10, 16)}
          initialLayout={{ height: 360, width }}
          locale="en"
          mode="single"
          onConfirm={() => null}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )

  try {
    await act(async () => {
      Dimensions.set({
        screen: { fontScale: 1, height: 844, scale: 2, width: 390 },
        window: { fontScale: 1, height: 844, scale: 2, width: 390 },
      })
    })
    const phone = await renderAt(390, 844)
    await fireEvent.press(phone.getByLabelText('November 2026'))
    const picker = phone.getByTestId('react-native-paper-dates-year-picker')
    const pickerStyle = StyleSheet.flatten(picker.props.style)
    expect(pickerStyle?.position).toBe('absolute')
    expect(pickerStyle?.bottom).toBe(0)
    expect(StyleSheet.flatten(picker.parent?.props.style)?.flex).toBe(1)

    await act(async () => {
      Dimensions.set({
        screen: { fontScale: 1, height: 1366, scale: 2, width: 1024 },
        window: { fontScale: 1, height: 1366, scale: 2, width: 1024 },
      })
    })
    const tablet = await renderAt(1024, 1366)
    await fireEvent.press(tablet.getByLabelText('November 2026'))
    const tabletPicker = tablet.getByTestId(
      'react-native-paper-dates-year-picker'
    )
    expect(StyleSheet.flatten(tabletPicker.parent?.props.style)?.flexGrow).toBe(
      0
    )
  } finally {
    await act(async () => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})

it('scrolls the landscape calendar and follows the window back to portrait', async () => {
  const saved = Dimensions.get('window')
  const rotate = (width: number, height: number) =>
    act(async () => {
      Dimensions.set({
        screen: { fontScale: 1, height, scale: 2, width },
        window: { fontScale: 1, height, scale: 2, width },
      })
    })
  try {
    await rotate(390, 844)
    const view = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { height: 844, width: 390, x: 0, y: 0 },
          insets: { bottom: 21, left: 0, right: 0, top: 0 },
        }}
      >
        <DatePickerModalContent
          date={new Date(2026, 4, 6)}
          locale="en"
          mode="single"
          onConfirm={() => null}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )
    const pageWidth = () =>
      view.container
        .queryAll((node) => {
          const style = StyleSheet.flatten(node.props.style)
          return (
            style?.position === 'absolute' &&
            style.overflow === 'hidden' &&
            typeof style.width === 'number'
          )
        })
        .map((node) => StyleSheet.flatten(node.props.style)?.width)[0]
    const measure = (width: number) =>
      act(() => {
        view.container
          .queryAll(
            (node) =>
              node.props.collapsable === false &&
              typeof node.props.onLayout === 'function'
          )
          .forEach((node) => {
            node.props.onLayout({
              nativeEvent: { layout: { height: 400, width, x: 0, y: 0 } },
            })
          })
      })
    const scroll = view.getByTestId('react-native-paper-dates-calendar-scroll')
    expect(scroll.props.scrollEnabled).toBe(true)
    expect(
      StyleSheet.flatten(scroll.props.contentContainerStyle).paddingBottom
    ).toBe(21)

    await measure(390)
    expect(pageWidth()).toBe(390)
    await rotate(844, 390)
    expect(pageWidth()).toBe(844)
    await measure(726)
    expect(pageWidth()).toBe(726)
    await rotate(390, 844)
    expect(pageWidth()).toBe(390)
  } finally {
    await act(async () => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})

it('lines the landscape header up with the weekday columns and keeps portrait padding', async () => {
  const saved = Dimensions.get('window')
  const rotate = (width: number, height: number) =>
    act(async () => {
      Dimensions.set({
        screen: { fontScale: 1, height, scale: 2, width },
        window: { fontScale: 1, height, scale: 2, width },
      })
    })
  const headerPadding = () =>
    StyleSheet.flatten(
      screen.getByText('Select date').parent?.parent?.props.style
    )
  let screen: Awaited<ReturnType<typeof render>>
  try {
    await rotate(844, 390)
    screen = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { height: 390, width: 844, x: 0, y: 0 },
          insets: { bottom: 0, left: 0, right: 0, top: 0 },
        }}
      >
        <DatePickerModalContent
          date={new Date(2026, 4, 6)}
          locale="en"
          mode="single"
          onConfirm={() => null}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )
    const landscape = headerPadding()
    expect(landscape.paddingStart).toBe(0)
    expect(landscape.paddingEnd).toBe(0)
    await rotate(390, 844)
    const portrait = headerPadding()
    expect(portrait.paddingStart).toBe(24)
    expect(portrait.paddingEnd).toBe(12)
  } finally {
    await act(async () => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})

it('focuses the first field when it opens in input display mode', async () => {
  const focus = jest.spyOn(TextInput.prototype, 'focus')
  const metrics = {
    frame: { height: 844, width: 390, x: 0, y: 0 },
    insets: { bottom: 0, left: 0, right: 0, top: 0 },
  }
  const open = async (displayMode: 'calendar' | 'input') => {
    focus.mockClear()
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <DatePickerModalContent
          displayMode={displayMode}
          endDate={new Date(2026, 4, 8)}
          locale="en"
          mode="range"
          onConfirm={() => null}
          onDismiss={() => null}
          startDate={new Date(2026, 4, 6)}
        />
      </SafeAreaProvider>
    )
    return focus.mock.calls.length
  }
  try {
    expect(await open('calendar')).toBe(0)
    expect(await open('input')).toBe(1)
  } finally {
    focus.mockRestore()
  }
})

it('insets the landscape edit header, close, save and divider like the field', async () => {
  const saved = Dimensions.get('window')
  const open = async (width: number, height: number) => {
    await act(async () => {
      Dimensions.set({
        screen: { fontScale: 1, height, scale: 2, width },
        window: { fontScale: 1, height, scale: 2, width },
      })
    })
    const screen = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { height, width, x: 0, y: 0 },
          insets: { bottom: 0, left: 0, right: 0, top: 0 },
        }}
      >
        <DatePickerModalContent
          date={new Date(2026, 11, 3)}
          displayMode="input"
          locale="en"
          mode="single"
          onConfirm={() => null}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )
    let closeNode = screen.getByLabelText('Close').parent
    while (
      closeNode &&
      StyleSheet.flatten(closeNode.props.style)?.marginStart === undefined
    ) {
      closeNode = closeNode.parent
    }
    const closeStart = StyleSheet.flatten(closeNode?.props.style)?.marginStart
    const divider = screen.container.queryAll(
      (node) =>
        StyleSheet.flatten(node.props.style)?.marginHorizontal === 24 &&
        StyleSheet.flatten(node.props.style)?.height !== undefined
    ).length
    await screen.unmount()
    return { closeStart, divider }
  }
  try {
    expect(await open(844, 390)).toEqual({ closeStart: 16, divider: 1 })
    const portrait = await open(390, 844)
    expect(portrait.closeStart).not.toBe(16)
    expect(portrait.divider).toBe(0)
  } finally {
    await act(async () => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})

it('opens the year list in the phone sheet without nesting it in a scroll view', async () => {
  const error = jest.spyOn(console, 'error').mockImplementation(() => undefined)
  try {
    const view = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { height: 844, width: 390, x: 0, y: 0 },
          insets: { bottom: 0, left: 0, right: 0, top: 0 },
        }}
      >
        <DatePickerModalContent
          date={new Date(2026, 10, 16)}
          initialLayout={{ height: 360, width: 390 }}
          locale="en"
          mode="single"
          onConfirm={() => null}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )
    await fireEvent.press(view.getByLabelText('November 2026'))
    const list = view.container.queryAll(
      (node) => typeof node.props.getItemCount === 'function'
    )[0]
    let nested = false
    for (let node = list?.parent; node; node = node.parent) {
      if (
        node.props.testID === 'react-native-paper-dates-calendar-scroll' &&
        node.props.getItemCount === undefined
      ) {
        nested = true
      }
    }
    expect(list).toBeTruthy()
    expect(nested).toBe(false)
    expect(
      error.mock.calls.filter(([message]) =>
        String(message).includes('VirtualizedLists should never be nested')
      )
    ).toHaveLength(0)
  } finally {
    error.mockRestore()
  }
})

it('warns when cancel and confirm labels fall back for an unregistered locale', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined)
  try {
    const screen = await render(
      <DatePickerInputForm
        locale="xx"
        mode="single"
        onChange={() => null}
        onConfirm={() => null}
        onDismiss={() => null}
        onRequestCalendar={() => null}
      />
    )
    expect(screen.getByText('Cancel')).toBeTruthy()
    expect(screen.getByText('OK')).toBeTruthy()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        'The locale xx is not registered, see https://web-ridge.github.io/react-native-paper-dates/guide/localization, key: cancel'
      )
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        'The locale xx is not registered, see https://web-ridge.github.io/react-native-paper-dates/guide/localization, key: confirm'
      )
    )
  } finally {
    warn.mockRestore()
  }
})

it('shows a new date prop in the header', async () => {
  const metrics = {
    frame: { height: 1366, width: 1024, x: 0, y: 0 },
    insets: { bottom: 0, left: 0, right: 0, top: 0 },
  }
  const content = (date: Date) => (
    <SafeAreaProvider initialMetrics={metrics}>
      <DatePickerModalContent
        date={date}
        locale="en"
        mode="single"
        onConfirm={() => null}
        onDismiss={() => null}
      />
    </SafeAreaProvider>
  )
  const screen = await render(content(new Date(2026, 10, 16)))
  expect(screen.getByText(/Nov 16/)).toBeTruthy()
  await screen.rerender(content(new Date(2026, 10, 20)))
  expect(screen.getByText(/Nov 20/)).toBeTruthy()
})

it('selects and saves the focused day with Enter', async () => {
  const onConfirm = jest.fn()
  const keys = installDateKeyListener()
  try {
    const single = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { height: 844, width: 390, x: 0, y: 0 },
          insets: { bottom: 0, left: 0, right: 0, top: 0 },
        }}
      >
        <DatePickerModalContent
          date={new Date(2026, 0, 15)}
          locale="en"
          mode="single"
          onConfirm={onConfirm}
          onDismiss={() => null}
        />
      </SafeAreaProvider>
    )
    await fireEvent(
      single.getByTestId('react-native-paper-dates-day-2026-0-20'),
      'focus',
      {}
    )
    await keys.press('Enter')
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onConfirm.mock.calls[0][0].date.toDateString()).toBe(
      new Date(2026, 0, 20).toDateString()
    )
  } finally {
    keys.restore()
  }
})
