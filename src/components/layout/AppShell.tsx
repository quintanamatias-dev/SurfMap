import { useState, useEffect } from 'react'
import { MapView } from '../map/MapView'
import { ForecastPanel } from '../forecast/ForecastPanel'
import { TimeSlider } from '../controls/TimeSlider'
import { DaySelector } from '../controls/DaySelector'
import { SpotSelector } from '../controls/SpotSelector'
import { useForecast } from '../../hooks/useForecast'
import { useScrape } from '../../hooks/useScrape'
import { SPOTS, DEFAULT_SPOT_ID, getSpotOrDefault } from '../../data/spots'
import { getArrowPositions } from '../../utils/spotArrows'

const STORAGE_KEY = 'surfmap:spotId'

/**
 * AppShell — root layout component.
 *
 * Owns all reactive state:
 *  - selectedSpotId (persisted to localStorage)
 *  - dayIndex / hourIndex for navigating the forecast grid
 *
 * Data flow:
 *  - SpotSelector → handleSpotChange → scrape → useForecast re-fetches
 *  - MapView gets center/zoom/arrowPositions derived from spot config
 *  - ForecastPanel gets beachOrientation from spot config (not forecast data)
 */
export function AppShell() {
  const [spotId, setSpotId] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY) ?? DEFAULT_SPOT_ID
  )
  const [dayIndex, setDayIndex] = useState(0)
  const [hourIndex, setHourIndex] = useState(0)

  const { data, isLoading, refresh } = useForecast(spotId)
  const { scrape, scraping } = useScrape()

  const spot = getSpotOrDefault(spotId)
  const arrowPositions = getArrowPositions(spot)
  const center: [number, number] = [spot.lat, spot.lon]

  // Persist spot selection
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, spotId)
  }, [spotId])

  async function handleSpotChange(newSpotId: string) {
    setSpotId(newSpotId)
    setDayIndex(0)
    setHourIndex(0)
    const newData = await scrape(newSpotId)
    if (newData) {
      // Scrape response contains the fresh data — trigger a refresh
      // to sync useForecast state with the new forecast.json
      refresh()
    }
  }

  function handleDayChange(index: number) {
    setDayIndex(index)
    setHourIndex(0)
  }

  // Show loading overlay while scraping or fetching
  if (!data || isLoading || scraping) {
    return (
      <div
        style={{
          position: 'relative',
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0f172a',
        }}
      >
        <div style={{ color: 'white', textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🌊</div>
          <div style={{ fontSize: 14, opacity: 0.7 }}>
            {scraping ? `Loading ${spot.name}...` : 'Loading forecast...'}
          </div>
        </div>
      </div>
    )
  }

  const dayData = data.forecast[dayIndex] ?? data.forecast[0]
  const currentHour = dayData.hours[hourIndex] ?? dayData.hours[0]

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* ── Map fills the entire viewport ── */}
      <div className="absolute inset-0" style={{ height: '100%', width: '100%' }}>
        <MapView
          currentHour={currentHour}
          center={center}
          zoom={spot.zoom}
          windPosition={arrowPositions.wind}
          swellPosition={arrowPositions.swell}
        />
      </div>

      {/* ── Spot selector — top-left floating pill ── */}
      <div className="absolute top-4 left-4 z-[1000]">
        <SpotSelector
          spots={SPOTS}
          selectedId={spotId}
          onChange={handleSpotChange}
          disabled={scraping}
        />
      </div>

      {/* ── Forecast panel — bottom-left floating card ── */}
      <div className="absolute bottom-20 left-4 z-[1000]">
        <ForecastPanel
          currentHour={currentHour}
          date={dayData.date}
          beachOrientation={spot.beachOrientation}
        />
      </div>

      {/* ── Day + time selectors — bottom bar ── */}
      <div className="absolute bottom-0 left-0 right-0 z-[1000]">
        <DaySelector
          days={data.forecast.map(d => d.date)}
          selectedIndex={dayIndex}
          onChange={handleDayChange}
        />
        <TimeSlider
          hours={dayData.hours.map(h => h.hour)}
          selectedIndex={hourIndex}
          onChange={setHourIndex}
        />
      </div>
    </div>
  )
}
