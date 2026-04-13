import { useState } from 'react'
import { MapView } from '../map/MapView'
import { ForecastPanel } from '../forecast/ForecastPanel'
import { TimeSlider } from '../controls/TimeSlider'
import { useForecast } from '../../hooks/useForecast'
import { useCurrentHour } from '../../hooks/useCurrentHour'

/**
 * AppShell — root layout component.
 *
 * Owns all reactive state (selectedHourIndex) and derives `currentHour`
 * from the hardcoded forecast data.  Passes data down to:
 *   - MapView → WindArrow + SwellArrow (live arrows on the map)
 *   - ForecastPanel → numeric panel (bottom-left card)
 *   - TimeSlider → hour picker (bottom bar)
 *
 * Data flow is strictly top-down (props). TimeSlider calls `onChange` UP
 * to update state here, triggering a re-render of all consumers.
 */
export function AppShell() {
  const { data } = useForecast()

  // v1 always shows the first (and only) forecast day
  const dayData = data.forecast[0]

  // Initialise to the closest hour to the current local time
  const initialIndex = useCurrentHour(dayData.hours)
  const [hourIndex, setHourIndex] = useState(initialIndex)

  const currentHour = dayData.hours[hourIndex]

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* ── Map fills the entire viewport ── */}
      <div className="absolute inset-0" style={{ height: '100%', width: '100%' }}>
        <MapView currentHour={currentHour} />
      </div>

      {/* ── Forecast panel — bottom-left floating card ── */}
      <div className="absolute bottom-20 left-4 z-[1000]">
        <ForecastPanel
          currentHour={currentHour}
          date={dayData.date}
          beachOrientation={data.spot.beachOrientation}
        />
      </div>

      {/* ── Time slider — bottom bar ── */}
      <div className="absolute bottom-0 left-0 right-0 z-[1000]">
        <TimeSlider
          hours={dayData.hours.map(h => h.hour)}
          selectedIndex={hourIndex}
          onChange={setHourIndex}
        />
      </div>
    </div>
  )
}
