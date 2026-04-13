/**
 * SURFmap — WindGuru scraper
 *
 * Intercepts the GFS model (id_model=3) forecast response from WindGuru's API.
 *
 * REAL API STRUCTURE (discovered empirically):
 *   URL: https://www.windguru.net/int/iapi.php?q=forecast&id_model=3&...
 *   json.fcst   → wind data: WINDSPD (m/s), WINDDIR (deg), initstamp (unix), hours (int[])
 *   json.fcst_sea → sea state: WINDSPD (m/s), WINDDIR (deg) — same indexing as fcst.hours
 *
 * NOTE: HTSGW (wave height) is NOT present in the WindGuru API responses for this spot.
 * Swell data is derived from fcst_sea WINDSPD/WINDDIR with a parameterisation
 * formula for significant wave height and a fixed period estimate.
 *
 * Timestamps are reconstructed as: initstamp + hours[i] * 3600
 */

import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { SpotForecast, ForecastHour } from '../src/types/forecast.ts'
import { degreesToCardinal } from '../src/utils/compass.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const SPOT_ID = 45435
const WINDGURU_URL = `https://www.windguru.cz/${SPOT_ID}`
const OUTPUT_PATH = path.join(__dirname, '../src/data/forecast.json')
const SCRAPE_TIMEOUT_MS = 45_000
const MS_TO_KNOTS = 1.9407
const HOURS_AHEAD = 48

// GFS model id — preferred because it has hourly resolution and ~240h range
const GFS_MODEL_ID = 3

const SPOT_META = {
  name: 'Praia do Rosa',
  lat: -28.1294,
  lon: -48.6417,
  beachOrientation: 80,
  facing: 'E',
} as const

// ─── Raw API types ────────────────────────────────────────────────────────────

interface FcstRaw {
  WINDSPD: number[]
  WINDDIR: number[]
  GUST?: number[]
  hours: number[]
  initstamp: number
  [key: string]: unknown
}

interface FcstSeaRaw {
  WINDSPD: number[]
  WINDDIR: number[]
  GUST?: number[]
  [key: string]: unknown
}

interface ApiResponse {
  id_model: number
  fcst: FcstRaw
  fcst_sea: FcstSeaRaw
}

// ─── Validators ──────────────────────────────────────────────────────────────

function validateFcst(fcst: unknown): fcst is FcstRaw {
  if (!fcst || typeof fcst !== 'object') return false
  const obj = fcst as Record<string, unknown>
  return (
    Array.isArray(obj['WINDSPD']) &&
    Array.isArray(obj['WINDDIR']) &&
    Array.isArray(obj['hours']) &&
    typeof obj['initstamp'] === 'number'
  )
}

function validateFcstSea(fcst_sea: unknown): fcst_sea is FcstSeaRaw {
  if (!fcst_sea || typeof fcst_sea !== 'object') return false
  const obj = fcst_sea as Record<string, unknown>
  return Array.isArray(obj['WINDSPD']) && Array.isArray(obj['WINDDIR'])
}

function validateApiResponse(json: unknown): json is ApiResponse {
  if (!json || typeof json !== 'object') return false
  const obj = json as Record<string, unknown>
  return (
    typeof obj['id_model'] === 'number' &&
    validateFcst(obj['fcst']) &&
    validateFcstSea(obj['fcst_sea'])
  )
}

// ─── Swell estimation ─────────────────────────────────────────────────────────
//
// WindGuru's fcst_sea contains the marine surface wind which drives wave growth.
// Since HTSGW (spectral wave height) is not exposed by the API, we derive a
// "locally-generated sea" estimate using a simplified Bretschneider fetch formula:
//   Hs ≈ 0.0248 × U² / g  (deep-water fully-developed sea)
//   where U = sea-surface wind speed (m/s), g = 9.81 m/s²
//
// Period estimate: Tp ≈ 0.729 × U  (simplified JONSWAP peak period)
// Both are capped at realistic bounds for coastal swell.

function estimateSwell(seaWindSpd: number): { height: number; period: number } {
  const g = 9.81
  const u = Math.max(seaWindSpd, 0)
  const rawHeight = (0.0248 * u * u) / g
  const height = Math.min(Math.round(rawHeight * 10) / 10, 6.0) // cap 6 m
  const rawPeriod = 0.729 * u
  const period = Math.min(Math.round(rawPeriod), 18) // cap 18 s
  return { height: Math.max(height, 0.1), period: Math.max(period, 3) }
}

// ─── Forecast Builder ─────────────────────────────────────────────────────────

function buildForecast(response: ApiResponse): SpotForecast {
  const { fcst, fcst_sea } = response
  const now = Date.now()
  const cutoff = now + HOURS_AHEAD * 60 * 60 * 1000

  // Group wind entries by local date (UTC-3, Brazil South, no DST since 2019)
  const byDate = new Map<string, ForecastHour[]>()

  for (let i = 0; i < fcst.hours.length; i++) {
    const ms = (fcst.initstamp + fcst.hours[i] * 3600) * 1000
    if (ms < now || ms > cutoff) continue

    const windSpd = fcst.WINDSPD[i]
    const windDir = fcst.WINDDIR[i]
    if (windSpd === null || windSpd === undefined || windDir === null || windDir === undefined) continue

    // Sea state from fcst_sea (parallel indexing)
    const seaWindSpd = fcst_sea.WINDSPD[i] ?? windSpd
    const seaWindDir = fcst_sea.WINDDIR[i] ?? windDir
    const { height, period } = estimateSwell(seaWindSpd)

    // UTC-3 fixed offset for Brazil South
    const localMs = ms - 3 * 60 * 60 * 1000
    const d = new Date(localMs)
    const date = d.toISOString().slice(0, 10)
    const hour = d.getUTCHours()

    const windDirRounded = Math.round(windDir)
    const seaDirRounded = Math.round(seaWindDir)

    const entry: ForecastHour = {
      hour,
      wind: {
        dir: windDirRounded,
        dirLabel: degreesToCardinal(windDirRounded),
        speed: Math.round(windSpd * MS_TO_KNOTS),
        unit: 'kn',
      },
      swell: {
        dir: seaDirRounded,
        dirLabel: degreesToCardinal(seaDirRounded),
        height,
        period,
        unit: 'm',
      },
    }

    if (!byDate.has(date)) byDate.set(date, [])
    byDate.get(date)!.push(entry)
  }

  const forecastDays = Array.from(byDate.entries()).map(([date, hours]) => ({ date, hours }))

  return {
    spot: { ...SPOT_META },
    forecast: forecastDays,
    generated: new Date().toISOString(),
  }
}

// ─── Scraper ──────────────────────────────────────────────────────────────────

async function scrape(): Promise<void> {
  console.log(`🏄 SURFmap scraper — WindGuru spot ${SPOT_ID} (GFS model ${GFS_MODEL_ID})`)
  const browser = await chromium.launch({ headless: true })

  try {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    })
    const page = await context.newPage()

    const forecastDataPromise = new Promise<ApiResponse>((resolve) => {
      page.on('response', async (response) => {
        const url = response.url()
        // WindGuru forecast requests come from windguru.net/int/iapi.php
        if (!url.includes('iapi.php') || !url.includes('q=forecast')) return
        // Skip forecast_spot (metadata endpoint)
        if (url.includes('q=forecast_spot')) return

        try {
          const json = (await response.json()) as Record<string, unknown>

          // Only accept the GFS model with valid wind + sea data
          if (
            json['id_model'] === GFS_MODEL_ID &&
            validateApiResponse(json)
          ) {
            const resp = json as unknown as ApiResponse
            console.log(
              `   ✓ GFS model — ${resp.fcst.hours.length} forecast slots, initstamp: ${resp.fcst.initstamp}`,
            )
            resolve(resp)
          }
        } catch {
          // Not JSON or validation failed — keep waiting
        }
      })
    })

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`Forecast data not received within ${SCRAPE_TIMEOUT_MS / 1000}s timeout`)),
        SCRAPE_TIMEOUT_MS,
      ),
    )

    console.log(`⏳ Navigating to ${WINDGURU_URL}...`)
    await page.goto(WINDGURU_URL, { waitUntil: 'domcontentloaded', timeout: 30000 })

    console.log('⏳ Waiting for GFS forecast API response...')
    const apiResponse = await Promise.race([forecastDataPromise, timeoutPromise])

    const forecast = buildForecast(apiResponse)
    const days = forecast.forecast.length
    const hours = forecast.forecast.reduce((sum, d) => sum + d.hours.length, 0)
    console.log(`📊 Transformed: ${days} days, ${hours} hours (next ${HOURS_AHEAD}h, UTC-3)`)

    fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true })
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(forecast, null, 2), 'utf-8')
    console.log(`✅ Written to ${OUTPUT_PATH}`)
    console.log(`📅 Generated: ${forecast.generated}`)
  } catch (err) {
    console.error('❌ Scrape failed:', (err as Error).message)
    throw err
  } finally {
    await browser.close()
  }
}

scrape().catch((err) => {
  console.error('❌ Fatal:', err.message)
  process.exit(1)
})
