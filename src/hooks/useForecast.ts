import type { SpotForecast } from '../types/forecast'
import forecastData from '../data/forecast.json'

// Type-assert the static JSON import as our strict SpotForecast type.
// TypeScript will catch shape mismatches at build time (resolveJsonModule: true).
const typedData = forecastData as SpotForecast

/**
 * Returns the hardcoded forecast data for Praia do Rosa.
 *
 * The returned shape is intentionally API-ready: v2 can replace this hook
 * body with a `useSWR` / `useQuery` call without touching any consumer.
 */
export function useForecast(): { data: SpotForecast } {
  return { data: typedData }
}
