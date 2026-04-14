import { useState, useEffect, useCallback } from 'react'
import type { SpotForecast } from '../types/forecast'

/**
 * Fetches the current forecast from the Vite dev server API.
 *
 * On mount: GET /api/forecast to load whatever is in forecast.json.
 * When spotId changes: re-fetches (the scrape that triggered the spotId
 * change will have already written new data to forecast.json).
 *
 * The `refresh` function manually triggers a GET /api/forecast re-fetch.
 */
export function useForecast(spotId: string): {
  data: SpotForecast | null
  isLoading: boolean
  error: string | null
  refresh: () => void
} {
  const [data, setData] = useState<SpotForecast | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchForecast = useCallback(() => {
    setIsLoading(true)
    setError(null)
    fetch('/api/forecast')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<SpotForecast>
      })
      .then(d => {
        setData(d)
        setIsLoading(false)
      })
      .catch(e => {
        setError((e as Error).message)
        setIsLoading(false)
      })
  }, [])

  useEffect(() => {
    fetchForecast()
  }, [spotId, fetchForecast])

  return { data, isLoading, error, refresh: fetchForecast }
}
