import { Marker } from 'react-leaflet'
import { createSwellIcon } from './ArrowIcon'
import type { ForecastHour } from '../../types/forecast'

interface Props {
  forecastHour: ForecastHour
  /** Lat/lon position for the swell arrow marker */
  position: [number, number]
}

/**
 * Renders a swell arrow Leaflet marker.
 *
 * Uses the redesigned three-arrow wave train icon (leader full, middle 0.6, tail 0.3).
 * Color token: #F97316 (orange-500).
 *
 * Height label shows wave height + unit (e.g. "1.7m") so the two arrows are
 * visually distinct — wind shows knots, swell shows metres.
 *
 * Key remounting pattern: same DivIcon remount trick as WindArrow.
 * See WindArrow.tsx for the full explanation.
 */
export function SwellArrow({ forecastHour, position }: Props) {
  const { swell } = forecastHour
  const icon = createSwellIcon(swell.dir, swell.dirLabel, `${swell.height}m`)

  return (
    <Marker
      position={position}
      icon={icon}
      interactive={false}
    />
  )
}
