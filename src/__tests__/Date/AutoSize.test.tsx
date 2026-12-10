import { render } from '@testing-library/react-native'
import { act, useState } from 'react'
import { Dimensions, StyleSheet, Text } from 'react-native'

import AutoSizer from '../../Date/AutoSizer'

it('follows a later layout instead of keeping the first measured size', async () => {
  const { getByText, root } = await render(
    <AutoSizer>
      {({ height, width }) => (
        <Text>
          {width}x{height}
        </Text>
      )}
    </AutoSizer>
  )

  const view = root!.queryAll((node) => node.type === 'View', {
    includeSelf: true,
  })[0]

  const layout = (width: number, height: number) => {
    view.props.onLayout({
      nativeEvent: { layout: { height, width, x: 0, y: 0 } },
    })
  }

  await act(() => {
    layout(320, 640)
  })

  expect(getByText('320x640')).toBeTruthy()
  const style = StyleSheet.flatten(view.props.style)
  expect(style.width).toBeUndefined()
  expect(style.height).toBeUndefined()

  await act(() => {
    layout(640, 320)
  })

  expect(getByText('640x320')).toBeTruthy()
})

it('renders with initialLayout before the first layout, then follows the measured size', async () => {
  const { getByText, root } = await render(
    <AutoSizer initialLayout={{ height: 400, width: 300 }}>
      {({ height, width }) => (
        <Text>
          {width}x{height}
        </Text>
      )}
    </AutoSizer>
  )

  expect(getByText('300x400')).toBeTruthy()

  const view = root!.queryAll((node) => node.type === 'View', {
    includeSelf: true,
  })[0]
  await act(() => {
    view.props.onLayout({
      nativeEvent: { layout: { height: 640, width: 320, x: 0, y: 0 } },
    })
  })

  expect(getByText('320x640')).toBeTruthy()
})

it('keeps its children mounted across resizes and remounts them on rotation', async () => {
  const saved = Dimensions.get('window')
  const resize = (width: number, height: number) =>
    act(() => {
      Dimensions.set({
        screen: { fontScale: 1, height, scale: 2, width },
        window: { fontScale: 1, height, scale: 2, width },
      })
    })
  let mounts = 0
  function Child() {
    useState(() => {
      mounts += 1
      return null
    })
    return null
  }
  try {
    await resize(390, 844)
    await render(<AutoSizer>{() => <Child />}</AutoSizer>)
    expect(mounts).toBe(1)
    await resize(400, 844)
    await resize(420, 800)
    expect(mounts).toBe(1)
    await resize(844, 390)
    expect(mounts).toBe(2)
  } finally {
    await act(() => {
      Dimensions.set({ screen: saved, window: saved })
    })
  }
})
