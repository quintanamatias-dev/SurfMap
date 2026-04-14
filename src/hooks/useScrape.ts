import { useState } from 'react'
import type { SpotForecast } from '../types/forecast'

/**
 * Hook that triggers the Vite dev-server scrape endpoint.
 *
 * POST /api/scrape/:spotId runs the scraper and returns the new forecast JSON
 * once complete. The caller can store this data or rely on useForecast to
 * re-fetch from GET /api/forecast after the scrape completes.
 */
export function useScrape() {
  const [scraping, setScraping] = useState(false)
  const [scrapeError, setScrapeError] = useState<string | null>(null)

  async function scrape(spotId: string): Promise<SpotForecast | null> {
    setScraping(true)
    setScrapeError(null)
    try {
      const res = await fetch(`/api/scrape/${spotId}`, { method: 'POST' })
      if (!res.ok) {
        const body = await res.json() as { error?: string }
        throw new Error(body.error ?? `Scrape failed (${res.status})`)
      }
      return await res.json() as SpotForecast
    } catch (e) {
      setScrapeError((e as Error).message)
      return null
    } finally {
      setScraping(false)
    }
  }

  return { scrape, scraping, scrapeError }
}
