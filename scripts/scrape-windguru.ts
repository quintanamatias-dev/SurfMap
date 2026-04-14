/**
 * SURFmap — WindGuru scraper (DOM-click strategy)
 *
 * Navigates to the WindGuru page for the given spot, clicks the first cell of
 * the wind-direction row to trigger degree-number population, then reads the
 * actual numeric values directly from the DOM table.
 *
 * Usage:
 *   npx tsx scripts/scrape-windguru.ts [spotId]
 *   npx tsx scripts/scrape-windguru.ts              # defaults to praia-do-rosa
 *   npx tsx scripts/scrape-windguru.ts el-emir      # scrapes El Emir
 *
 * Rows extracted:
 *   tabid_0_0_SMER   → WINDDIR (degrees)
 *   tabid_0_0_WINDSPD → wind speed (knots — page shows knots)
 *   tabid_0_0_HTSGW  → wave height (metres)
 *   tabid_0_0_PERPW  → wave period (seconds)
 *   tabid_0_0_DIRPW  → swell direction (degrees)
 *
 * Each <td data-x='{"unixtime":...}'> cell carries its own UTC timestamp.
 */

import { chromium } from 'playwright'
import type { Page, ElementHandle } from 'playwright'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import type { SpotForecast, ForecastHour } from '../src/types/forecast.ts'
import { degreesToCardinal } from '../src/utils/compass.ts'
import { SPOTS, DEFAULT_SPOT_ID } from '../src/data/spots.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ─── Spot selection from CLI arg ─────────────────────────────────────────────

const spotId = process.argv[2] || DEFAULT_SPOT_ID
const spot = SPOTS.find(s => s.id === spotId)

if (!spot) {
  console.error(`❌ Unknown spot ID: "${spotId}"`)
  console.error(`   Valid spots: ${SPOTS.map(s => s.id).join(', ')}`)
  process.exit(1)
}

const SPOT_URL = `https://www.windguru.cz/${spot.windguruId}`
const OUTPUT_PATH = path.join(__dirname, '../src/data/forecast.json')
const HOURS_AHEAD = 48

// ─── Row extraction ───────────────────────────────────────────────────────────

/**
 * Reads all <td data-x> cells in a row and returns a Map of unixtime → value.
 * Skips cells whose text is empty or non-numeric.
 */
async function extractRow(page: Page, rowId: string): Promise<Map<number, number>> {
  const cells: ElementHandle[] = await page.$$(`#${rowId} td[data-x]`)
  const result = new Map<number, number>()

  for (const cell of cells) {
    const dataX = await cell.getAttribute('data-x')
    const text = (await cell.innerText()).trim()

    if (!dataX || !text) continue

    let unixtime: number
    try {
      const parsed = JSON.parse(dataX) as { unixtime?: number }
      if (typeof parsed.unixtime !== 'number') continue
      unixtime = parsed.unixtime
    } catch {
      continue
    }

    const value = parseFloat(text)
    if (isNaN(value)) continue

    result.set(unixtime, value)
  }

  return result
}

// ─── Forecast builder ─────────────────────────────────────────────────────────

interface RowMaps {
  windDir: Map<number, number>
  windSpd: Map<number, number>
  waveHeight: Map<number, number>
  wavePeriod: Map<number, number>
  swellDir: Map<number, number>
}

function buildForecast(rows: RowMaps): SpotForecast {
  const now = Date.now()
  const cutoff = now + HOURS_AHEAD * 60 * 60 * 1000

  // Use windDir timestamps as the master timeline (it's always populated after click)
  const timestamps = Array.from(rows.windDir.keys()).sort((a, b) => a - b)

  const byDate = new Map<string, ForecastHour[]>()

  for (const unix of timestamps) {
    const ms = unix * 1000
    if (ms < now || ms > cutoff) continue

    const windDirDeg = rows.windDir.get(unix)
    const windSpdKn = rows.windSpd.get(unix)

    // Both wind values are mandatory
    if (windDirDeg === undefined || windSpdKn === undefined) continue

    const swellDirDeg = rows.swellDir.get(unix) ?? windDirDeg
    const height = rows.waveHeight.get(unix) ?? 0.5
    const period = rows.wavePeriod.get(unix) ?? 8

    // Apply the spot's UTC offset for local time conversion
    const offsetMs = spot!.utcOffset * 60 * 60 * 1000
    const localMs = ms + offsetMs
    const d = new Date(localMs)
    const date = d.toISOString().slice(0, 10)
    const hour = d.getUTCHours()

    const windDir = Math.round(windDirDeg)
    const swellDir = Math.round(swellDirDeg)

    const entry: ForecastHour = {
      hour,
      wind: {
        dir: windDir,
        dirLabel: degreesToCardinal(windDir),
        speed: Math.round(windSpdKn),
        unit: 'kn',
      },
      swell: {
        dir: swellDir,
        dirLabel: degreesToCardinal(swellDir),
        height: Math.round(height * 10) / 10,
        period: Math.round(period),
        unit: 'm',
      },
    }

    if (!byDate.has(date)) byDate.set(date, [])
    byDate.get(date)!.push(entry)
  }

  const forecastDays = Array.from(byDate.entries()).map(([date, hours]) => ({ date, hours }))

  return {
    spot: {
      name: spot!.name,
      lat: spot!.lat,
      lon: spot!.lon,
      beachOrientation: spot!.beachOrientation,
      facing: spot!.facing,
    },
    forecast: forecastDays,
    generated: new Date().toISOString(),
  }
}

// ─── Wait helper ──────────────────────────────────────────────────────────────

/**
 * Waits until at least one cell in the given row contains a non-empty number.
 * Times out after `ms` milliseconds.
 */
async function waitForRowData(page: Page, rowId: string, ms = 10_000): Promise<void> {
  const deadline = Date.now() + ms
  while (Date.now() < deadline) {
    const filled = await page.evaluate((id) => {
      const cells = document.querySelectorAll(`#${id} td[data-x]`)
      for (const cell of cells) {
        const t = (cell as HTMLElement).innerText.trim()
        if (t && !isNaN(parseFloat(t))) return true
      }
      return false
    }, rowId)

    if (filled) return
    await page.waitForTimeout(500)
  }
  throw new Error(`Row #${rowId} still empty after ${ms}ms`)
}

// ─── Scraper ──────────────────────────────────────────────────────────────────

async function scrape(): Promise<void> {
  console.log(`🏄 SURFmap scraper — WindGuru DOM-click strategy`)
  console.log(`🌊 Spot: ${spot!.name} (${spot!.id}) — WindGuru ${spot!.windguruId}`)
  console.log(`   URL: ${SPOT_URL}`)

  const browser = await chromium.launch({ headless: true })

  try {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      locale: 'en-US',
    })
    const page = await context.newPage()

    // ── 1. Navigate ────────────────────────────────────────────────────────
    console.log(`⏳ Navigating to ${SPOT_URL}...`)
    await page.goto(SPOT_URL, { waitUntil: 'domcontentloaded', timeout: 30_000 })

    // ── 2. Wait for the forecast table to render ───────────────────────────
    console.log('⏳ Waiting for forecast table (SMER row)...')
    await page.waitForSelector('#tabid_0_0_SMER', { timeout: 30_000 })

    // Give JS a moment to finish initial rendering
    await page.waitForTimeout(1500)

    // ── 3. Click the first SMER cell to reveal degree numbers ──────────────
    // WindGuru populates numeric values lazily on interaction with the arrow row.
    console.log('🖱  Clicking SMER row to reveal degree values...')

    // Try clicking any visible td in the SMER row
    const clickTarget = await page.$('#tabid_0_0_SMER td')
    if (clickTarget) {
      await clickTarget.click()
    } else {
      // Fallback: click anywhere in the row element itself
      await page.click('#tabid_0_0_SMER')
    }

    // Wait for DOM update after click
    await page.waitForTimeout(2000)

    // ── 4. Check if degrees appeared; if not, try DIRPW click as fallback ──
    console.log('⏳ Waiting for SMER row to have numeric data...')
    try {
      await waitForRowData(page, 'tabid_0_0_SMER', 8_000)
    } catch {
      console.log('⚠️  SMER still empty — trying DIRPW click as fallback...')
      const dirpwTarget = await page.$('#tabid_0_0_DIRPW td')
      if (dirpwTarget) await dirpwTarget.click()
      await page.waitForTimeout(3000)
      await waitForRowData(page, 'tabid_0_0_SMER', 8_000)
    }

    // ── 5. Extract all rows ────────────────────────────────────────────────
    console.log('📊 Extracting row data from DOM...')

    const [windDir, windSpd, waveHeight, wavePeriod, swellDir] = await Promise.all([
      extractRow(page, 'tabid_0_0_SMER'),
      extractRow(page, 'tabid_0_0_WINDSPD'),
      extractRow(page, 'tabid_0_0_HTSGW'),
      extractRow(page, 'tabid_0_0_PERPW'),
      extractRow(page, 'tabid_0_0_DIRPW'),
    ])

    console.log(`   SMER    (wind dir):   ${windDir.size} cells`)
    console.log(`   WINDSPD (wind speed): ${windSpd.size} cells`)
    console.log(`   HTSGW   (wave height):${waveHeight.size} cells`)
    console.log(`   PERPW   (wave period):${wavePeriod.size} cells`)
    console.log(`   DIRPW   (swell dir):  ${swellDir.size} cells`)

    // Sample the first few values for sanity check
    const firstWind = [...windDir.entries()][0]
    const firstSpd = [...windSpd.entries()][0]
    if (firstWind) console.log(`   First wind dir: ${firstWind[1]}° at unix ${firstWind[0]}`)
    if (firstSpd) console.log(`   First wind spd: ${firstSpd[1]} kn at unix ${firstSpd[0]}`)

    if (windDir.size === 0) {
      throw new Error('SMER row is empty — no wind direction data extracted')
    }
    if (windSpd.size === 0) {
      throw new Error('WINDSPD row is empty — no wind speed data extracted')
    }

    // ── 6. Build and write forecast ────────────────────────────────────────
    const forecast = buildForecast({ windDir, windSpd, waveHeight, wavePeriod, swellDir })

    const days = forecast.forecast.length
    const hours = forecast.forecast.reduce((sum, d) => sum + d.hours.length, 0)
    console.log(`📊 Transformed: ${days} days, ${hours} hours (next ${HOURS_AHEAD}h, UTC${spot!.utcOffset})`)

    if (hours === 0) {
      throw new Error('Forecast has 0 hours — possible timestamp mismatch or all data out of window')
    }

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
