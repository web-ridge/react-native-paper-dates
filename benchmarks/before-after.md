# Calendar and scroll-wheel benches

Measured with `BENCH=1` on the Jest perf tests, five runs each. Times are the median React profiler `actualDuration` in milliseconds. Render counts do not vary between runs.

```
BENCH=1 BENCH_OUT=/tmp/bench bunx jest --watchAll=false --no-coverage \
  src/__tests__/Date/calendar.perf.test.tsx \
  src/__tests__/Time/scroll.perf.test.tsx
```

The calendar numbers come from `src/__tests__/Date/calendar.perf.test.tsx`. The scroll numbers come from `src/__tests__/Time/scroll.perf.test.tsx` with a 12-hour clock.

## Single-date calendar, first commit

The pages beside the open month mount on the following commit. Total day mounts stay 90. They are split across two frames instead of landing on the first one.

| | Before | After |
| --- | ---: | ---: |
| First commit | 50 ms, 90 days, 3 months | 33 ms, 31 days, 1 month |
| Following commit | 1 ms, 0 days | 19 ms, 59 days, 2 months |

## Selection update

Day cells that change still render. Months that the new selection does not touch skip their grid.

| | Before | After |
| --- | ---: | ---: |
| Single date, same month | 6 ms, 2 days, 3 months | 2 ms, 2 days, 1 month |
| Range end moved inside one month | 8 ms, 9 days, 7 months | 4 ms, 9 days, 1 month |

Vertical range mount stays 212 days across 7 months. That path was already windowed.

## Scroll time picker, after the offscreen copies mount

iOS copy counts are unchanged, so its 247 animated nodes are the control. Android now mounts 3 copies of each wheel instead of 11 hour copies and 5 minute copies.

| | Before | After |
| --- | ---: | ---: |
| Android animated nodes | 439 | 223 |
| Android mount | 82 ms | 46 ms |
| Android first paint | 83 nodes | 83 nodes |
| iOS animated nodes | 247 | 247 |
