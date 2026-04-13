import L from 'leaflet'
import { buildArrowHTML } from '../../utils/arrows'
import { degreesToArrowRotation } from '../../utils/compass'

/**
 * Factory that creates a Leaflet DivIcon for a wind or swell arrow marker.
 *
 * Internally calls `degreesToArrowRotation` to convert the meteorological
 * "from" direction into the CSS rotation angle used by `buildArrowHTML`.
 *
 * @param dir   - Meteorological degrees (direction FROM which wind/swell arrives)
 * @param label - Cardinal label (e.g. "NNE", "SE")
 * @param speed - Formatted speed string with unit (e.g. "9kn" or "1.7m")
 * @param color - CSS color for arrow and labels (e.g. "#3B82F6")
 */
export function createArrowIcon(
  dir: number,
  label: string,
  speed: string,
  color: string,
): L.DivIcon {
  const rotationDeg = degreesToArrowRotation(dir)

  return new L.DivIcon({
    // Empty string removes Leaflet's default white-box `leaflet-div-icon` styling
    className: '',
    html: buildArrowHTML(rotationDeg, dir, label, speed, color),
    iconSize: [80, 80],
    iconAnchor: [40, 40],
  })
}
