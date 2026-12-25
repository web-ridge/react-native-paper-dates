import { type RefObject, useEffect } from 'react'
import { Platform, type ViewInstance } from 'react-native'

import { useIsRtl } from '../shared/rtl'
import { isTextField, useLatest } from '../shared/utils'
import { getDaysInMonth } from './dateUtils'

type DatePickerKeyHandlers = {
  getFocusedDay?: () => Date | undefined
  getVisibleMonth: () => Date
  onConfirm?: (day?: Date) => void
  onFocusDate?: (date: Date) => void
  onMoveDay?: (deltaDays: number) => void
  onMoveFocus?: (deltaMonths: number) => void
  onMoveMonth?: (deltaMonths: number) => void
  onOpenMonthMenu?: () => void
  onOpenYearMenu?: () => void
}

const itemSelector = '[role="button"]:not([aria-disabled="true"])'

const menuFrames = 10

const tabbableDaySelector =
  '[data-testid^="react-native-paper-dates-day-"][tabindex="0"]'

function arrowDelta(key: string, rowLength: number, rtl: boolean) {
  if (key === 'ArrowUp') return -rowLength
  if (key === 'ArrowDown') return rowLength
  if (key === 'ArrowLeft') return rtl ? 1 : -1
  if (key === 'ArrowRight') return rtl ? -1 : 1
  return undefined
}

function isControl(target: EventTarget | null) {
  return !!(target as Partial<Element> | null)?.closest?.(
    'a, button, [role="button"]'
  )
}

export function useDatePickerKeys(
  enabled: boolean,
  handlers: DatePickerKeyHandlers
) {
  const rtl = useIsRtl()
  const handlersRef = useLatest(handlers)
  useEffect(() => {
    const target = globalThis.window
    if (
      !enabled ||
      Platform.OS !== 'web' ||
      !target?.addEventListener ||
      !target.removeEventListener
    ) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTextField(event.target)) return
      const key = event.key
      if (key === 'Enter') {
        const day = handlersRef.current.getFocusedDay?.()
        if (!day && isControl(event.target)) return
        event.preventDefault()
        event.stopPropagation()
        if (!event.repeat) handlersRef.current.onConfirm?.(day)
        return
      }
      const delta = arrowDelta(key, 7, rtl)
      if (delta !== undefined) {
        event.preventDefault()
        handlersRef.current.onMoveDay?.(delta)
        return
      }
      if (key === 'Home' || key === 'End') {
        event.preventDefault()
        const month = handlersRef.current.getVisibleMonth()
        const day =
          key === 'Home'
            ? 1
            : getDaysInMonth({
                month: month.getMonth(),
                year: month.getFullYear(),
              })
        handlersRef.current.onFocusDate?.(
          new Date(month.getFullYear(), month.getMonth(), day)
        )
        return
      }
      if (key === 'PageDown' || key === 'PageUp') {
        event.preventDefault()
        const months = (key === 'PageDown' ? 1 : -1) * (event.shiftKey ? 12 : 1)
        handlersRef.current.onMoveMonth?.(months)
        handlersRef.current.onMoveFocus?.(months)
        return
      }
      if (event.shiftKey && (key === 'm' || key === 'M')) {
        event.preventDefault()
        handlersRef.current.onOpenMonthMenu?.()
        return
      }
      if (event.shiftKey && (key === 'y' || key === 'Y')) {
        event.preventDefault()
        handlersRef.current.onOpenYearMenu?.()
      }
    }
    target.addEventListener('keydown', onKeyDown, true)
    return () => target.removeEventListener('keydown', onKeyDown, true)
  }, [enabled, handlersRef, rtl])
}

export function useMenuKeys(
  menuRef: RefObject<ViewInstance | null>,
  { columns, onClose }: { columns: number; onClose: () => void }
) {
  const rtl = useIsRtl()
  const latest = useLatest({ columns, onClose, rtl })

  useEffect(() => {
    const target = globalThis.window
    if (Platform.OS !== 'web' || !target?.addEventListener) return
    const onKeyDown = (event: KeyboardEvent) => {
      const { key } = event
      if (key === 'Escape' || (event.shiftKey && /^[my]$/i.test(key))) {
        event.preventDefault()
        event.stopPropagation()
        latest.current.onClose()
        return
      }
      const delta = arrowDelta(key, latest.current.columns, latest.current.rtl)
      if (delta === undefined) return
      event.preventDefault()
      const menu = menuRef.current as unknown as HTMLElement | null
      if (!menu?.querySelectorAll) return
      const items = [...menu.querySelectorAll<HTMLElement>(itemSelector)]
      const index = items.indexOf(document.activeElement as HTMLElement)
      items[index + delta]?.focus()
    }
    target.addEventListener('keydown', onKeyDown, true)
    return () => target.removeEventListener('keydown', onKeyDown, true)
  }, [latest, menuRef])

  useEffect(() => {
    const menu = menuRef.current as unknown as HTMLElement | null
    if (Platform.OS !== 'web' || !menu?.querySelector) return
    const dialog = menu.closest('[role="dialog"]')
    const opener = document.activeElement as HTMLElement | null
    let frame = 0
    let framesLeft = menuFrames
    const focusItem = () => {
      framesLeft -= 1
      if (!menu.contains(document.activeElement)) {
        const selected = menu.querySelector<HTMLElement>(
          `${itemSelector}[aria-pressed="true"]`
        )
        const fallback =
          framesLeft > 0 ? null : menu.querySelector<HTMLElement>(itemSelector)
        const item = selected ?? fallback
        item?.focus({ preventScroll: true })
      }
      if (framesLeft > 0) frame = requestAnimationFrame(focusItem)
    }
    frame = requestAnimationFrame(focusItem)
    return () => {
      cancelAnimationFrame(frame)
      requestAnimationFrame(() => {
        const active = document.activeElement
        if (active && active !== document.body) return
        const next = opener?.isConnected
          ? opener
          : dialog?.querySelector<HTMLElement>(tabbableDaySelector)
        next?.focus()
      })
    }
  }, [menuRef])
}
