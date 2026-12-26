import {
  type CSSProperties,
  memo,
  type ReactNode,
  type UIEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { PanResponder, View, type ViewStyle } from 'react-native'
import { useTheme } from 'react-native-paper'

import { useIsRtl } from '../shared/rtl'
import { sharedStyles } from '../shared/styles'
import { themeColor, useLatest } from '../shared/utils'
import { focusRingReach } from '../Time/timeUtils'
import AutoSizer from './AutoSizer'
import {
  overlayScrollbarPadding,
  weekdayScrollbarInset,
} from './CalendarHeader'
import { defaultEndYear, defaultStartYear } from './dateUtils'
import { dayNamesHeight } from './DayNames'
import {
  getMonthHeight,
  getVerticalListMetrics,
  getVerticalMonthScrollY,
  getVerticalMonthsOffset,
  indexFromVerticalScroll,
} from './monthLayout'
import {
  assignMonthSlots,
  getMaxIndex,
  getMinIndex,
  getVerticalWindow,
  isIndexWithinRange,
  type MonthSlot,
  nextVisibleIndexes,
  type RenderProps,
  type SwiperProps,
  useCalendarKeyboard,
  useFocusDate,
  useYearChange,
} from './SwiperUtils'

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect

const empty = () => null
const swipeDistance = 48
const swipeSlop = 12
const swipeSurface = { touchAction: 'pan-y' } as ViewStyle

function createSwipeResponder(latest: {
  readonly current: { onSwipe: (delta: number) => void; rtl: boolean }
}) {
  return PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) =>
      Math.abs(dx) > swipeSlop && Math.abs(dx) > Math.abs(dy) * 2,
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) < swipeDistance) return
      latest.current.onSwipe(dx < 0 === latest.current.rtl ? -1 : 1)
    },
  })
}

function Swiper({
  endYear,
  focusDate,
  getFocusedDay,
  initialIndex,
  initialLayout,
  keyboardEnabled = true,
  onFocusDate,
  onKeyboardConfirm,
  onMoveDay,
  onMoveFocus,
  onOpenMonthMenu,
  onOpenYearMenu,
  renderFooter,
  renderHeader,
  renderItem,
  scrollMode,
  selectedYear,
  startWeekOnMonday,
  startYear,
}: SwiperProps) {
  const [index, setIndex] = useState(initialIndex)
  const indexRef = useLatest(index)

  const isHorizontal = scrollMode === 'horizontal'

  const shiftIndex = (delta: number) => {
    setIndex((prev) => {
      const newIndex = prev + delta
      return isIndexWithinRange(newIndex, startYear, endYear) ? newIndex : prev
    })
  }
  const onNext = () => shiftIndex(1)
  const onPrev = () => shiftIndex(-1)

  const swipe = useLatest({ onSwipe: shiftIndex, rtl: useIsRtl() })
  const [responder] = useState(() => createSwipeResponder(swipe))

  const renderProps = {
    index,
    onNext,
    onPrev,
  }
  useFocusDate(
    (newIndex) => {
      setIndex(newIndex)
    },
    {
      currentIndexRef: indexRef,
      endYear,
      focusDate,
      startYear,
    }
  )
  useCalendarKeyboard(keyboardEnabled, indexRef, {
    endYear,
    getFocusedDay,
    onConfirm: onKeyboardConfirm,
    onFocusDate,
    onMoveDay,
    onMoveFocus,
    onMoveMonth: shiftIndex,
    onOpenMonthMenu,
    onOpenYearMenu,
    startYear,
  })
  useYearChange(
    (newIndex) => {
      if (newIndex && isIndexWithinRange(newIndex, startYear, endYear)) {
        setIndex(newIndex)
      }
    },
    {
      currentIndexRef: indexRef,
      endYear,
      selectedYear,
      startYear,
    }
  )

  return (
    <>
      {isHorizontal ? (
        <View
          {...responder.panHandlers}
          style={[sharedStyles.hug, swipeSurface]}
        >
          {renderItem({
            active: true,
            index,
            onNext,
            onPrev,
          })}
          {renderHeader ? renderHeader(renderProps) : null}
        </View>
      ) : (
        <>
          {renderHeader &&
            renderHeader({
              ...renderProps,
              endInset: weekdayScrollbarInset(),
            })}
          <AutoSizer initialLayout={initialLayout}>
            {({ height, width }) => (
              <VerticalScroller
                contentInset={overlayScrollbarPadding()}
                endYear={endYear}
                height={height}
                index={index}
                initialIndex={initialIndex}
                renderItem={renderItem}
                startWeekOnMonday={startWeekOnMonday}
                startYear={startYear}
                width={width}
              />
            )}
          </AutoSizer>
        </>
      )}
      {renderFooter && renderFooter(renderProps)}
    </>
  )
}

function VerticalScroller({
  contentInset,
  endYear,
  height,
  index: requestedIndex,
  initialIndex,
  renderItem,
  startWeekOnMonday,
  startYear,
  width,
}: {
  contentInset: number
  endYear?: number
  height: number
  index: number
  initialIndex: number
  renderItem: (renderProps: RenderProps) => ReactNode
  startWeekOnMonday: boolean
  startYear?: number
  width: number
}) {
  const theme = useTheme()

  const parentRef = useRef<HTMLDivElement | null>(null)

  const effectiveEndYear = endYear || defaultEndYear
  const effectiveStartYear = startYear || defaultStartYear

  const constrainedInitialIndex = isIndexWithinRange(
    initialIndex,
    effectiveStartYear,
    effectiveEndYear
  )
    ? initialIndex
    : Math.max(
        Math.min(initialIndex, getMaxIndex(effectiveEndYear)),
        getMinIndex(effectiveStartYear)
      )

  const [activeIndex, setActiveIndex] = useState(constrainedInitialIndex)
  const [monthWindow, setMonthWindow] = useState<{
    indexes: number[]
    slots: MonthSlot[]
  }>(() => {
    const indexes = getVerticalWindow(
      constrainedInitialIndex,
      effectiveStartYear,
      effectiveEndYear
    )
    return { indexes, slots: assignMonthSlots([], indexes) }
  })

  const idx = useRef<number>(constrainedInitialIndex)

  const scrollerStyle: CSSProperties = {
    boxSizing: 'border-box',
    colorScheme: theme.dark ? 'dark' : 'light',
    height,
    overflow: 'auto',
    overflowAnchor: 'none',
    paddingInlineEnd: contentInset,
    scrollbarColor: `${themeColor(theme.colors.outline)} ${themeColor(
      theme.colors.surfaceContainerHigh
    )}`,
    scrollPaddingBottom: focusRingReach,
    scrollPaddingTop: dayNamesHeight + focusRingReach,
    width,
  }

  const verticalMetrics = useMemo(
    () =>
      getVerticalListMetrics(
        getMinIndex(effectiveStartYear, effectiveEndYear),
        getMaxIndex(effectiveStartYear, effectiveEndYear),
        startWeekOnMonday,
        effectiveStartYear,
        effectiveEndYear
      ),
    [effectiveEndYear, effectiveStartYear, startWeekOnMonday]
  )

  const trackStyle: CSSProperties = {
    height: verticalMetrics.height,
    position: 'relative',
  }

  const onScroll = (e: UIEvent) => {
    const top = e.currentTarget?.scrollTop
    if (top === undefined) {
      return
    }

    setActiveIndex(
      indexFromVerticalScroll(
        top + height / 2,
        verticalMetrics.origin,
        startWeekOnMonday,
        effectiveStartYear,
        effectiveEndYear
      )
    )

    const index = indexFromVerticalScroll(
      top,
      verticalMetrics.origin,
      startWeekOnMonday,
      effectiveStartYear,
      effectiveEndYear
    )

    if (
      !isIndexWithinRange(index, effectiveStartYear, effectiveEndYear) ||
      idx.current === index
    ) {
      return
    }

    idx.current = index
    setMonthWindow((current) => {
      const indexes = nextVisibleIndexes(
        current.indexes,
        index,
        effectiveStartYear,
        effectiveEndYear
      )
      if (indexes === current.indexes) return current
      return {
        indexes,
        slots: assignMonthSlots(current.slots, indexes),
      }
    })
  }

  useIsomorphicLayoutEffect(() => {
    const element = parentRef.current
    if (!element) {
      return
    }
    element.scrollTo({
      top: getVerticalMonthScrollY(
        idx.current,
        verticalMetrics.origin,
        startWeekOnMonday,
        effectiveStartYear,
        effectiveEndYear
      ),
    })
  }, [])

  const requestedMounted = monthWindow.indexes.includes(requestedIndex)

  const revealRequested = useLatest(() => {
    if (requestedMounted) return
    parentRef.current?.scrollTo({
      top: getVerticalMonthScrollY(
        requestedIndex,
        verticalMetrics.origin,
        startWeekOnMonday,
        effectiveStartYear,
        effectiveEndYear
      ),
    })
  })

  useEffect(() => {
    revealRequested.current()
  }, [requestedIndex, revealRequested])

  return (
    <div
      onScroll={onScroll}
      ref={parentRef}
      style={scrollerStyle}
      tabIndex={-1}
    >
      <div style={trackStyle}>
        {monthWindow.slots.map(({ monthIndex, slot }) => {
          const monthStyle: CSSProperties = {
            height: getMonthHeight(
              'vertical',
              monthIndex,
              startWeekOnMonday,
              effectiveStartYear,
              effectiveEndYear
            ),
            left: 0,
            position: 'absolute',
            right: 0,
            transform: `translateY(${
              getVerticalMonthsOffset(
                monthIndex,
                startWeekOnMonday,
                effectiveStartYear,
                effectiveEndYear
              ) - verticalMetrics.origin
            }px)`,
          }
          return (
            <div key={slot} style={monthStyle}>
              {renderItem({
                active: monthIndex === activeIndex,
                index: monthIndex,
                onNext: empty,
                onPrev: empty,
              })}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default memo(Swiper)
