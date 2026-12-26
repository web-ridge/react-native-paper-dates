import { useCallback, useMemo } from 'react'

import { dateTimeFormat } from '../shared/intl'

import {
  calendarDateKey,
  calendarKeySet,
  dateToUnix,
  getEndOfDay,
  getStartOfDay,
  isDateWithinOptionalRange,
} from './dateUtils'
import type { ValidRangeType } from './types'

const digitPattern = /\d|[٠-٩۰-۹]/
const inputSample = new Date(2020, 9, 1)

function maskFromFormatter(
  formatter: Intl.DateTimeFormat,
  locale: string | undefined
) {
  return formatter
    .formatToParts(inputSample)
    .map((part) => {
      if (part.type === 'year') return locale === 'pt' ? 'AAAA' : 'YYYY'
      if (part.type === 'month') return 'MM'
      if (part.type === 'day') return 'DD'
      return part.value
    })
    .join('')
}

function formatDigits(digits: string, groups: number[], separators: string[]) {
  let offset = 0
  let result = ''
  for (let index = 0; index < groups.length; index += 1) {
    const size = groups[index]!
    const chunk = digits.slice(offset, offset + size)
    if (!chunk) break
    result += chunk
    offset += chunk.length
    if (chunk.length === size && offset < digits.length) {
      result += separators[index]
    }
  }
  return result
}

function isPlaceholder(char: string) {
  return 'ADMYadmy'.includes(char)
}

function maskLayout(mask: string) {
  const groups: number[] = []
  let index = 0
  const separators: string[] = []
  while (index < mask.length) {
    let size = 0
    while (index < mask.length && isPlaceholder(mask[index]!)) {
      size += 1
      index += 1
    }
    if (size === 0) break
    let separator = ''
    while (index < mask.length && !isPlaceholder(mask[index]!)) {
      separator += mask[index]
      index += 1
    }
    groups.push(size)
    separators.push(separator)
  }
  return { groups, separators }
}

function startsIsoDate(digits: string, mask: string, separator: string) {
  if (!mask.startsWith('DD') || !/^(19|20)\d\d$/.test(digits)) return false
  return separator !== '-' || Number(digits.slice(2)) > 12
}

function startsOtherOrder(digits: string, mask: string) {
  if (digits.length < 3 || mask.startsWith('YYYY') || mask.startsWith('AAAA')) {
    return false
  }
  const first = Number(digits.slice(0, 2))
  return mask.startsWith('MM') ? first > 12 : first > 31
}

export function maskTypedDate(previous: string, text: string, mask: string) {
  const { groups, separators } = maskLayout(mask)
  const digitsIn = (value: string) =>
    [...value].filter((char) => digitPattern.test(char)).join('')
  const format = (digits: string) => formatDigits(digits, groups, separators)
  const chars = [...text]
  const added = text.startsWith(previous) ? text.slice(previous.length) : ''
  if (chars.length && chars.every((char) => digitPattern.test(char))) {
    const capacity = groups.reduce((total, size) => total + size, 0)
    const wouldDropDigits = chars.length > capacity && added.length !== 1
    return wouldDropDigits || startsOtherOrder(text, mask) ? text : format(text)
  }
  const previousDigits = digitsIn(previous)
  if (previous !== format(previousDigits)) return text
  if (added === '-' && startsIsoDate(previousDigits, mask, separators[0])) {
    return `${previousDigits}-`
  }
  if (added.length && [...added].every((char) => digitPattern.test(char))) {
    return format(digitsIn(text))
  }
  return text
}

export function useInputFormat({
  formatter,
  locale,
}: {
  formatter: Intl.DateTimeFormat
  locale: string | undefined
}) {
  return useMemo(
    () => maskFromFormatter(formatter, locale),
    [formatter, locale]
  )
}

export function useInputFormatter({ locale }: { locale: string | undefined }) {
  return useMemo(
    () =>
      dateTimeFormat(locale, {
        calendar: 'gregory',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    [locale]
  )
}

export function useRangeChecker(validRange: ValidRangeType | undefined) {
  const disabledDates = validRange?.disabledDates

  const disabledKeys = calendarKeySet(disabledDates)

  const validEnd = validRange?.endDate

  const endUnix =
    validEnd instanceof Date ? dateToUnix(getEndOfDay(validEnd)) : undefined

  const validStart = validRange?.startDate

  const startUnix =
    validStart instanceof Date
      ? dateToUnix(getStartOfDay(validStart))
      : undefined

  const isDisabled = useCallback(
    (day: Date) => disabledKeys.has(calendarDateKey(day)),
    [disabledKeys]
  )

  const isWithinValidRange = useCallback(
    (day: Date) => {
      return isDateWithinOptionalRange(day, {
        endUnix: endUnix,
        startUnix: startUnix,
      })
    },
    [endUnix, startUnix]
  )

  return { disabledKeys, isDisabled, isWithinValidRange, validEnd, validStart }
}
