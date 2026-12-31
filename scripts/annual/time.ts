// Every Annual stat is bucketed in the user's local time (UTC+8).
export const OFFSET_HOURS = 8
const OFFSET_MS = OFFSET_HOURS * 3_600_000

/** YYYY-MM-DD in local time. */
export function dayKey(date: Date) {
  return new Date(date.getTime() + OFFSET_MS).toISOString().slice(0, 10)
}

/** Hour of day (0–23) in local time. */
export function localHour(date: Date) {
  return new Date(date.getTime() + OFFSET_MS).getUTCHours()
}

/** The UTC instants where the local year starts and ends. */
export function yearBounds(year: number) {
  return {
    start: new Date(Date.UTC(year, 0, 1) - OFFSET_MS),
    end: new Date(Date.UTC(year + 1, 0, 1) - OFFSET_MS),
  }
}

/**
 * Splits [start, end) at local hour boundaries. That lets one session add
 * minutes to every hour and day it touches.
 */
export function* hourSlices(start: Date, end: Date) {
  let cursor = start.getTime()
  const stop = end.getTime()
  while (cursor < stop) {
    const local = cursor + OFFSET_MS
    const nextHour = (Math.floor(local / 3_600_000) + 1) * 3_600_000 - OFFSET_MS
    const sliceEnd = Math.min(nextHour, stop)
    const at = new Date(cursor)
    yield { day: dayKey(at), hour: localHour(at), minutes: (sliceEnd - cursor) / 60_000 }
    cursor = sliceEnd
  }
}

export function inYear(day: string, year: number) {
  return day.startsWith(`${year}-`)
}
