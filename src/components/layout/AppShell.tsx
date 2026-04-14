import { useState } from 'react'
import { MapView } from '../map/MapView'
import { ForecastPanel } from '../forecast/ForecastPanel'
import { TimeSlider } from '../controls/TimeSlider'
import { DaySelector } from '../controls/DaySelector'
import { useForecast } from '../../hooks/useForecast'
import { useCurrentHour } from '../../hooks/useCurrentHour'

export function AppShell() {
  const { data } = useForecast()

  const [dayIndex, setDayIndex] = useState(0)
  const dayData = data.forecast[dayIndex]

  const initialIndex = useCurrentHour(dayData.hours)
  const [hourIndex, setHourIndex] = useState(initialIndex)

  const currentHour = dayData.hours[hourIndex]

  function handleDayChange(index: number) {
    setDayIndex(index)
    setHourIndex(0)
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <div className="absolute inset-0" style={{ height: '100%', width: '100%' }}>
        <MapView currentHour={currentHour} />
      </div>

      <div className="absolute bottom-20 left-4 z-[1000]">
        <ForecastPanel
          currentHour={currentHour}
          date={dayData.date}
          beachOrientation={data.spot.beachOrientation}
        />
      </div>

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
