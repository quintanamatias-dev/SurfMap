import type { SpotConfig } from '../data/spots'

export interface ArrowPositions {
  wind: [number, number]   // [lat, lon]
  swell: [number, number]
}

/**
 * Computes offshore arrow positions for a given spot.
 *
 * Places wind and swell arrows in the ocean, away from the beach,
 * using the spot's beachOrientation to determine the offshore direction.
 *
 * For Praia do Rosa (E-facing, 80°): arrows land east of beach in the ocean. ✓
 * For El Emir (SE-facing, 135°): arrows land southeast of beach in the ocean. ✓
 */
export function getArrowPositions(spot: SpotConfig): ArrowPositions {
  const RAD = Math.PI / 180
  const WIND_DIST = 0.010   // degrees (~1.1 km)
  const SWELL_DIST = 0.016  // degrees (~1.8 km)

  // "Into the ocean" = the direction the beach faces
  const facingRad = spot.beachOrientation * RAD

  const windLat = spot.lat + Math.cos(facingRad) * WIND_DIST
  const windLon = spot.lon + Math.sin(facingRad) * WIND_DIST

  const swellLat = spot.lat + Math.cos(facingRad) * SWELL_DIST
  const swellLon = spot.lon + Math.sin(facingRad) * SWELL_DIST

  return {
    wind: [windLat, windLon],
    swell: [swellLat, swellLon],
  }
}

/**
 * Alias for getArrowPositions — used in AppShell and design docs.
 */
export const computeArrowPositions = getArrowPositions
