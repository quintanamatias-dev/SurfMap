import type { ForecastHour } from '../types/forecast'

/**
 * Returns the index of the forecast hour that is closest to the current
 * local time.  Falls back to 0 if `hours` is empty or no match is found.
 *
 * This hook is pure (no side effects) — it reads `new Date()` once on mount.
 * For reactive clock behaviour, wrap in a `useState` + `useEffect`.
 */
export function useCurrentHour(hours: ForecastHour[]): number {
  if (hours.length === 0) return 0

  const nowHour = new Date().getHours()

  let bestIndex = 0
  let bestDiff = Infinity

  for (let i = 0; i < hours.length; i++) {
    const diff = Math.abs(hours[i].hour - nowHour)
    if (diff < bestDiff) {
      bestDiff = diff
      bestIndex = i
    }
  }

  return bestIndex
}
