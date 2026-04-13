import { MapContainer, TileLayer } from 'react-leaflet'
import { WindArrow } from './WindArrow'
import { SwellArrow } from './SwellArrow'
import type { ForecastHour } from '../../types/forecast'

// Esri World Imagery — free, no API key required, high resolution
const ESRI_TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const ESRI_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics'

// Praia do Rosa, SC — fixed map center and zoom for v1
const MAP_CENTER: [number, number] = [-28.1294, -48.6417]
const MAP_ZOOM = 14

interface Props {
  currentHour: ForecastHour
}

/**
 * Full-viewport Leaflet map with:
 *  - Esri satellite imagery tile layer
 *  - Wind arrow marker at the offshore break (blue)
 *  - Swell arrow marker at the offshore break (orange)
 *
 * Accepts `currentHour` from AppShell and passes it down to both markers.
 * The map itself has no internal state — all reactive data flows from the parent.
 */
export function MapView({ currentHour }: Props) {
  return (
    <MapContainer
      center={MAP_CENTER}
      zoom={MAP_ZOOM}
      style={{ height: '100%', width: '100%' }}
      zoomControl={true}
      scrollWheelZoom={true}
    >
      <TileLayer
        url={ESRI_TILE_URL}
        attribution={ESRI_ATTRIBUTION}
        maxZoom={19}
      />
      <WindArrow key={`wind-${currentHour.hour}-${currentHour.wind.dir}`} forecastHour={currentHour} />
      <SwellArrow key={`swell-${currentHour.hour}-${currentHour.swell.dir}`} forecastHour={currentHour} />
    </MapContainer>
  )
}
