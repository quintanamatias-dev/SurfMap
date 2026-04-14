import { Marker } from 'react-leaflet'
import { createWindIcon } from './ArrowIcon'
import type { ForecastHour } from '../../types/forecast'

interface Props {
  forecastHour: ForecastHour
  /** Lat/lon position for the wind arrow marker */
  position: [number, number]
}

/**
 * Renders a wind arrow Leaflet marker.
 *
 * Uses the redesigned bold single-arrow icon with circular dark backdrop and glow.
 * Color token: #93C5FD (blue-300).
 *
 * Key remounting pattern: `key={wind-${hour}-${dir}}` forces React to
 * unmount and remount the Marker whenever direction or hour changes.
 * This works around the react-leaflet quirk where DivIcon HTML is NOT
 * updated reactively — only a full remount refreshes the icon.
 */
export function WindArrow({ forecastHour, position }: Props) {
  const { wind } = forecastHour
  const icon = createWindIcon(wind.dir, wind.dirLabel, `${wind.speed}kn`)

  return (
    <Marker
      position={position}
      icon={icon}
      interactive={false}
    />
  )
}
