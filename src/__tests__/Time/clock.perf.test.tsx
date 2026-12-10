import { Profiler, type ProfilerOnRenderCallback } from 'react'
import { PaperProvider } from 'react-native-paper'

import { fireEvent, render } from '@testing-library/react-native'

import AnalogClock from '../../Time/AnalogClock'
import AnalogClockHours from '../../Time/AnalogClockHours'
import AnalogClockMinutes from '../../Time/AnalogClockMinutes'
import ClockNumber from '../../Time/ClockNumber'
import {
  circleSize,
  getAngle,
  getHours,
  getHourType,
  getHourTypeFromOffset,
  hourTypes,
} from '../../Time/timeUtils'

type MemoComponent = {
  type: (props: never) => unknown
}

const enabled =
  (globalThis as { process?: { env?: { BENCH?: string } } }).process?.env
    ?.BENCH === '1'

function countRenders(component: MemoComponent) {
  let renders = 0
  const inner = component.type
  component.type = ((props: never) => {
    renders += 1
    return inner(props)
  }) as MemoComponent['type']
  return {
    read: () => renders,
    reset() {
      renders = 0
    },
  }
}

const clockRenders = countRenders(AnalogClock as unknown as MemoComponent)
const hourFaceRenders = countRenders(
  AnalogClockHours as unknown as MemoComponent
)
const minuteFaceRenders = countRenders(
  AnalogClockMinutes as unknown as MemoComponent
)
const numberRenders = countRenders(ClockNumber as unknown as MemoComponent)

function pickedHour(x: number, y: number, hours: number) {
  const angle = getAngle(x, y, circleSize)
  const inner = getHourTypeFromOffset(x, y, circleSize) === hourTypes.pm
  let picked = getHours(angle, getHourType(hours))
  if (inner) picked += 12
  if (picked === 12) picked = 0
  if (picked === 24) picked = 12
  return picked
}

function hourPoint(hours: number, target: number, radius: number) {
  const center = circleSize / 2
  for (let step = 0; step < 720; step += 1) {
    const angle = (step / 720) * Math.PI * 2
    const x = center + Math.cos(angle) * radius
    const y = center + Math.sin(angle) * radius
    if (pickedHour(x, y, hours) === target) return { x, y }
  }
  throw new Error(`no point for hour ${target}`)
}

let reactMs = 0
const collectRender: ProfilerOnRenderCallback = (
  _id,
  _phase,
  actualDuration
) => {
  reactMs += actualDuration
}

function takeCounts() {
  const snapshot = {
    clocks: clockRenders.read(),
    hourFaces: hourFaceRenders.read(),
    minuteFaces: minuteFaceRenders.read(),
    numbers: numberRenders.read(),
    reactMs: Number(reactMs.toFixed(3)),
  }
  clockRenders.reset()
  hourFaceRenders.reset()
  minuteFaceRenders.reset()
  numberRenders.reset()
  reactMs = 0
  return snapshot
}

function Clock({ onChange }: { onChange: () => void }) {
  'use no memo'
  return (
    <PaperProvider>
      <Profiler id="clock" onRender={collectRender}>
        <AnalogClock
          focused="hours"
          hours={10}
          is24Hour
          locale="en"
          minutes={0}
          onChange={onChange}
        />
      </Profiler>
    </PaperProvider>
  )
}

it('records analog clock hover cost', async () => {
  'use no memo'
  if (!enabled) return
  const same = hourPoint(10, 3, 110)
  const other = hourPoint(10, 6, 110)
  const ignore = () => null
  const ignoreAgain = () => null

  clockRenders.reset()
  hourFaceRenders.reset()
  minuteFaceRenders.reset()
  numberRenders.reset()
  reactMs = 0

  const view = await render(<Clock onChange={ignore} />)
  const mount = takeCounts()
  const clock = view.getByTestId('react-native-paper-dates-clock')

  for (let move = 0; move < 8; move += 1) {
    await fireEvent(clock, 'pointerMove', {
      nativeEvent: { offsetX: same.x, offsetY: same.y },
    })
  }
  const sameHour = takeCounts()

  for (let move = 0; move < 8; move += 1) {
    const point = move % 2 === 0 ? other : same
    await fireEvent(clock, 'pointerMove', {
      nativeEvent: { offsetX: point.x, offsetY: point.y },
    })
  }
  const hourChange = takeCounts()

  await view.rerender(<Clock onChange={ignoreAgain} />)
  const parentRerender = takeCounts()

  console.log(
    `CLOCK_BENCH ${JSON.stringify({
      hourChange,
      mount,
      parentRerender,
      sameHour,
    })}`
  )
  expect(mount.numbers).toBeGreaterThan(0)
})
