import { Marker } from 'react-leaflet'
import { createArrowIcon } from './ArrowIcon'
import type { ForecastHour } from '../../types/forecast'

// Fixed offshore position for the wind arrow (ocean, north of the break)
const WIND_POSITION: [number, number] = [-28.126, -48.634]

// Blue — sky/wind colour token
const WIND_COLOR = '#3B82F6'

interface Props {
  forecastHour: ForecastHour
}

/**
 * Renders a wind arrow Leaflet marker.
 *
 * Key remounting pattern: `key={wind-${hour}-${dir}}` forces React to
 * unmount and remount the Marker whenever direction or hour changes.
 * This works around the react-leaflet quirk where DivIcon HTML is NOT
 * updated reactively — only a full remount refreshes the icon.
 */
export function WindArrow({ forecastHour }: Props) {
  const { wind } = forecastHour
  const icon = createArrowIcon(wind.dir, wind.dirLabel, `${wind.speed}kn`, WIND_COLOR)

  return (
    <Marker
      position={WIND_POSITION}
      icon={icon}
      interactive={false}
    />
  )
}
