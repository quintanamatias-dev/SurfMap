import type { SpotConfig } from '../data/spots'

export interface ArrowPositions {
  wind: [number, number]   // [lat, lon]
  swell: [number, number]
}

/**
 * Returns the arrow positions for a spot.
 * Positions are defined manually per-spot in the SpotConfig to guarantee
 * they land in the water in front of the correct beach.
 */
export function getArrowPositions(spot: SpotConfig): ArrowPositions {
  return {
    wind: spot.arrows.wind,
    swell: spot.arrows.swell,
  }
}

/** Alias for getArrowPositions */
export const computeArrowPositions = getArrowPositions
