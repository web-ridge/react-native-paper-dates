import { useEffect, useRef, useState } from 'react'

import { getTranslation } from '../translations/utils'
import { interpretTypedDate } from './dateUtils'
import {
  maskTypedDate,
  useInputFormat,
  useInputFormatter,
  useRangeChecker,
} from './inputFormat'
import type { ValidRangeType } from './types'

export default function useDateInput({
  inputMode,
  locale,
  onChange,
  onValidationError,
  validRange,
  value,
}: {
  inputMode: 'start' | 'end'
  locale: string | undefined
  onChange: (d: Date | undefined) => void
  onValidationError?: (error: string | null) => void
  validRange: ValidRangeType | undefined
  value: Date | undefined
}) {
  const formatter = useInputFormatter({ locale })
  const inputFormat = useInputFormat({ formatter, locale })

  const [draft, setDraft] = useState('')
  const [error, setError] = useState<null | string>(null)
  const [focused, setFocused] = useState(false)
  const [rejected, setRejected] = useState<null | string>(null)

  const errorRef = useRef(error)
  const onValidationErrorRef = useRef(onValidationError)
  const reportedValue = useRef(value)

  const formattedValue = value ? formatter.format(value) : ''

  // eslint-disable-next-line react-hooks/refs
  errorRef.current = error

  // eslint-disable-next-line react-hooks/refs
  onValidationErrorRef.current = onValidationError

  const { isDisabled, isWithinValidRange, validEnd, validStart } =
    useRangeChecker(validRange)

  const displayedValue = focused ? draft : (rejected ?? formattedValue)

  const onChangeText = (text: string) => {
    setDraft(
      text.length < draft.length
        ? text
        : maskTypedDate(draft, text, inputFormat)
    )
    if (rejected) setRejected(null)
  }

  const onFocus = () => {
    setDraft(rejected ?? formattedValue)
    setFocused(true)
  }

  const report = (inputError: string | null) => {
    setError(inputError)
    onValidationError?.(inputError)
  }

  const commit = (text: string) => {
    const reject = (message: string) => {
      report(message)
      setRejected(text)
    }
    const next = interpretTypedDate(text, inputFormat, inputMode, {
      isDisabled,
      isWithinValidRange,
    })
    if (next.issue === 'disabled') {
      reject(getTranslation(locale, 'dateIsDisabled'))
      return
    }
    if (next.issue === 'format') {
      reject(
        getTranslation(
          locale,
          'notAccordingToDateFormat',
          () => 'notAccordingToDateFormat'
        )(inputFormat)
      )
      return
    }
    if (next.issue === 'range') {
      const errors =
        validStart && validEnd
          ? [
              `${getTranslation(
                locale,
                'mustBeBetween',
                () => 'mustBeBetween'
              )(formatter.format(validStart), formatter.format(validEnd))}`,
            ]
          : [
              validStart
                ? getTranslation(
                    locale,
                    'mustBeHigherThan',
                    () => 'mustBeHigherThan'
                  )(formatter.format(validStart))
                : '',
              validEnd
                ? getTranslation(
                    locale,
                    'mustBeLowerThan',
                    () => 'mustBeLowerThan'
                  )(formatter.format(validEnd))
                : '',
            ]
      reject(errors.filter((message) => message).join(' '))
      return
    }

    report(null)
    setRejected(null)
    onChange(next.date)
  }

  const onBlur = () => {
    setFocused(false)
    commit(draft)
  }

  useEffect(() => {
    if (reportedValue.current === value) return
    reportedValue.current = value
    setRejected(null)
    if (!errorRef.current) return
    setError(null)
    onValidationErrorRef.current?.(null)
  }, [value])

  return {
    displayedValue,
    error,
    formattedValue,
    inputFormat,
    onBlur,
    onChange,
    onChangeText,
    onFocus,
    onSubmitEditing: () => commit(focused ? draft : displayedValue),
  }
}
