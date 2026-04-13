import { Marker } from 'react-leaflet'
import { createArrowIcon } from './ArrowIcon'
import type { ForecastHour } from '../../types/forecast'

// Fixed offshore position for the swell arrow (slightly south of wind arrow)
const SWELL_POSITION: [number, number] = [-28.132, -48.633]

// Orange/coral — ocean swell colour token
const SWELL_COLOR = '#F97316'

interface Props {
  forecastHour: ForecastHour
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
export function SwellArrow({ forecastHour }: Props) {
  const { swell } = forecastHour
  const icon = createArrowIcon(
    swell.dir,
    swell.dirLabel,
    `${swell.height}m`,
    SWELL_COLOR,
  )

  return (
    <Marker
      position={SWELL_POSITION}
      icon={icon}
      interactive={false}
    />
  )
}
