import { MapContainer, TileLayer, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import { WindArrow } from './WindArrow'
import { SwellArrow } from './SwellArrow'
import type { ForecastHour } from '../../types/forecast'

// Esri World Imagery — free, no API key required, high resolution
const ESRI_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const ESRI_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'

/**
 * Inner component that animates the map to a new center/zoom using flyTo.
 * Must be rendered inside a MapContainer so it can access the Leaflet map
 * instance via useMap().
 */
function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.5 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, center[0], center[1], zoom])
  return null
}


interface Props {
  currentHour: ForecastHour
  /** Map center [lat, lon] derived from the selected spot */
  center: [number, number]
  /** Map zoom level derived from the selected spot */
  zoom: number
  /** Lat/lon position for the wind arrow marker */
  windPosition: [number, number]
  /** Lat/lon position for the swell arrow marker */
  swellPosition: [number, number]
}

/**
 * Full-viewport Leaflet map with:
 *  - Esri satellite imagery tile layer
 *  - Wind arrow marker at the offshore break (blue)
 *  - Swell arrow marker at the offshore break (orange)
 *  - MapController for animated spot-switching via flyTo
 *  - ClickCoords debug helper (TEMPORARY — for calibration)
 *
 * Accepts `currentHour` from AppShell and passes it down to both markers.
 * The map itself has no internal state — all reactive data flows from the parent.
 */
export function MapView({ currentHour, center, zoom, windPosition, swellPosition }: Props) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: '100%', width: '100%' }}
      zoomControl={true}
      scrollWheelZoom={true}
    >
      <TileLayer
        url={ESRI_TILE_URL}
        attribution={ESRI_ATTRIBUTION}
        maxZoom={19}
      />
      <MapController center={center} zoom={zoom} />
      <WindArrow
        key={`wind-${currentHour.hour}-${currentHour.wind.dir}`}
        forecastHour={currentHour}
        position={windPosition}
      />
      <SwellArrow
        key={`swell-${currentHour.hour}-${currentHour.swell.dir}`}
        forecastHour={currentHour}
        position={swellPosition}
      />
    </MapContainer>
  )
}
