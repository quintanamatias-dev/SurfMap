import L from 'leaflet'
import { buildArrowHTML, buildWindArrowHTML, buildSwellArrowHTML } from '../../utils/arrows'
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
 * @deprecated Use createWindIcon or createSwellIcon instead.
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

/**
 * Factory that creates a styled Leaflet DivIcon for a wind arrow marker.
 *
 * Renders a bold single arrow with filled head, circular dark backdrop and glow.
 * Color token: #93C5FD (blue-300).
 *
 * @param dir   - Meteorological degrees (direction FROM which wind arrives)
 * @param label - Cardinal label (e.g. "NNE", "SE")
 * @param speed - Formatted speed string with unit (e.g. "9kn")
 */
export function createWindIcon(dir: number, label: string, speed: string): L.DivIcon {
  const rotationDeg = degreesToArrowRotation(dir)
  return new L.DivIcon({
    className: '',
    html: buildWindArrowHTML(rotationDeg, dir, label, speed),
    iconSize: [60, 60],
    iconAnchor: [30, 30],
  })
}

/**
 * Factory that creates a styled Leaflet DivIcon for a swell arrow marker.
 *
 * Renders a three-arrow wave train (leader full opacity, middle 0.6, tail 0.3).
 * Color token: #F97316 (orange-500).
 *
 * @param dir    - Meteorological degrees (direction FROM which swell arrives)
 * @param label  - Cardinal label (e.g. "NNE", "SE")
 * @param height - Formatted height string with unit (e.g. "1.7m")
 */
export function createSwellIcon(dir: number, label: string, height: string): L.DivIcon {
  const rotationDeg = degreesToArrowRotation(dir)
  return new L.DivIcon({
    className: '',
    html: buildSwellArrowHTML(rotationDeg, dir, label, height),
    iconSize: [60, 100],
    iconAnchor: [30, 50],
  })
}
