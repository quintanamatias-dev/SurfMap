import { Marker } from 'react-leaflet'
import { createArrowIcon } from './ArrowIcon'
import type { ForecastHour } from '../../types/forecast'

// Orange/coral — ocean swell colour token
const SWELL_COLOR = '#F97316'

interface Props {
  forecastHour: ForecastHour
  /** Lat/lon position for the swell arrow marker */
  position: [number, number]
}

/**
 * Renders a swell arrow Leaflet marker.
 *
 * Speed label shows wave height + unit (e.g. "1.7m") so the two arrows are
 * visually distinct — wind shows knots, swell shows metres.
 *
 * Key remounting pattern: same DivIcon remount trick as WindArrow.
 * See WindArrow.tsx for the full explanation.
 */
export function SwellArrow({ forecastHour, position }: Props) {
  const { swell } = forecastHour
  const icon = createArrowIcon(
    swell.dir,
    swell.dirLabel,
    `${swell.height}m`,
    SWELL_COLOR,
  )

  return (
    <Marker
      position={position}
      icon={icon}
      interactive={false}
    />
  )
}
