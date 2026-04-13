/**
 * 16-point compass labels in clockwise order starting from North.
 * Each sector spans 360/16 = 22.5°.
 */
const COMPASS_16: readonly string[] = [
  'N',   // 0 – 11.25
  'NNE', // 11.25 – 33.75
  'NE',  // 33.75 – 56.25
  'ENE', // 56.25 – 78.75
  'E',   // 78.75 – 101.25
  'ESE', // 101.25 – 123.75
  'SE',  // 123.75 – 146.25
  'SSE', // 146.25 – 168.75
  'S',   // 168.75 – 191.25
  'SSW', // 191.25 – 213.75
  'SW',  // 213.75 – 236.25
  'WSW', // 236.25 – 258.75
  'W',   // 258.75 – 281.25
  'WNW', // 281.25 – 303.75
  'NW',  // 303.75 – 326.25
  'NNW', // 326.25 – 348.75
] as const

/**
 * Converts a meteorological degree (0–360) to a 16-point compass label.
 *
 * @param deg - Degrees from true North, clockwise (0=N, 90=E, 180=S, 270=W)
 * @returns Cardinal label e.g. "N", "NNE", "SE", "WSW"
 */
export function degreesToCardinal(deg: number): string {
  // Normalise to [0, 360)
  const normalised = ((deg % 360) + 360) % 360
  // Each of 16 sectors spans 22.5°; add half a sector to centre the lookup
  const index = Math.round(normalised / 22.5) % 16
  return COMPASS_16[index]
}

/**
 * Returns the CSS rotation angle for a meteorological arrow.
 *
 * Meteorological convention: direction FROM which the wind/swell comes.
 * The arrow tip should point IN the direction the air/water is travelling TO,
 * i.e. rotating 180° from the "from" direction.
 *
 * Example: wind FROM the North (0°) → it moves SOUTHWARD → arrow points down
 * → rotation = 180°.
 *
 * @param deg - Meteorological degrees (direction from which it arrives)
 * @returns CSS rotation in degrees for `transform: rotate(Xdeg)`
 */
export function degreesToArrowRotation(deg: number): number {
  return (deg + 180) % 360
}

/**
 * Returns true when the wind is blowing offshore (away from the beach).
 *
 * Offshore means the wind comes FROM the land side, i.e. the wind direction
 * is roughly opposite to the beach's facing direction.
 * We consider ±45° tolerance around the ideal offshore angle.
 *
 * @param windDir         - Wind direction in degrees (meteorological FROM)
 * @param beachOrientation - Direction the beach faces in degrees (e.g. 80 for east-facing)
 */
export function isOffshore(windDir: number, beachOrientation: number): boolean {
  // The "perfect offshore" wind comes FROM the opposite of the beach facing
  const offshoreFrom = (beachOrientation + 180) % 360
  const diff = Math.abs(((windDir - offshoreFrom + 180 + 360) % 360) - 180)
  return diff <= 45
}
