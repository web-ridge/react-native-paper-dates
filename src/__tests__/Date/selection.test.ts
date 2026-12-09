import { monthSelectionProps, pressDate } from '../../Date/selection'

it('sorts multiple dates without Array.prototype.toSorted', () => {
  const proto = Array.prototype as unknown as {
    toSorted?: typeof Array.prototype.toSorted
  }
  const original = proto.toSorted
  delete proto.toSorted

  try {
    expect(typeof Array.prototype.toSorted).toBe('undefined')
    const first = new Date(2026, 5, 2)
    const second = new Date(2026, 0, 15)
    const next = pressDate({ dates: [first], mode: 'multiple' }, second)
    expect(next.dates?.map((date) => date.getTime())).toEqual([
      second.getTime(),
      first.getTime(),
    ])
  } finally {
    if (original) {
      proto.toSorted = original
    }
  }
})

it('gives a month only the selection it can draw', () => {
  const date = new Date(2026, 0, 15)
  const focusedDate = new Date(2026, 3, 2)
  const startDate = new Date(2026, 0, 20)
  const endDate = new Date(2026, 2, 2)
  const inside = new Date(2026, 0, 15)
  const boundary = new Date(2026, 0, 31)
  const far = new Date(2026, 5, 1)

  expect(
    monthSelectionProps(2026, 0, 'single', { date, focusedDate }).date
  ).toBe(date)
  expect(monthSelectionProps(2026, 1, 'single', { date }).date).toBeUndefined()
  expect(
    monthSelectionProps(2026, 3, 'single', { focusedDate }).focusedDate
  ).toBe(focusedDate)
  expect(
    monthSelectionProps(2026, 4, 'single', { focusedDate }).focusedDate
  ).toBeUndefined()

  expect(
    monthSelectionProps(2025, 11, 'range', { endDate, startDate }).startDate
  ).toBeUndefined()
  expect(
    monthSelectionProps(2026, 1, 'range', { endDate, startDate }).startDate
  ).toBe(startDate)
  expect(
    monthSelectionProps(2026, 3, 'range', { endDate, startDate }).endDate
  ).toBeUndefined()

  expect(
    monthSelectionProps(2026, 1, 'multiple', { dates: [inside] }).dates
  ).toBeUndefined()
  expect(
    monthSelectionProps(2026, 1, 'multiple', { dates: [boundary] }).dates
  ).toEqual([boundary])
  expect(
    monthSelectionProps(2026, 0, 'multiple', { dates: [inside, far] }).dates
  ).toEqual([inside, far])
})

it('toggles a date out of a multiple selection', () => {
  const date = new Date(2026, 5, 2)
  const next = pressDate({ dates: [date], mode: 'multiple' }, date)
  expect(next.dates).toEqual([])
  expect(next.change).toBe('removed')
})
