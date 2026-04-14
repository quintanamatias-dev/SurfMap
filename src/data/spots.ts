export interface SpotConfig {
  id: string
  name: string
  windguruId: number
  lat: number
  lon: number
  zoom: number
  /** Degrees from true North that the beach faces (used for offshore detection) */
  beachOrientation: number
  /** Compass cardinal label matching beachOrientation (e.g. "E") */
  facing: string
  /** UTC offset in hours (e.g. -3 for BRT) */
  utcOffset: number
}

export const SPOTS: SpotConfig[] = [
  {
    id: 'praia-do-rosa',
    name: 'Praia do Rosa',
    windguruId: 168386,
    lat: -28.1294,
    lon: -48.6417,
    zoom: 14,
    beachOrientation: 80,
    facing: 'E',
    utcOffset: -3,
  },
  {
    id: 'el-emir',
    name: 'El Emir',
    windguruId: 405892,
    lat: -34.9629,
    lon: -54.9404,
    zoom: 14,
    beachOrientation: 135,
    facing: 'SE',
    utcOffset: -3,
  },
]

export const DEFAULT_SPOT_ID = 'praia-do-rosa'

/** Returns the spot config for the given id, or throws if not found */
export function getSpot(id: string): SpotConfig {
  const spot = SPOTS.find(s => s.id === id)
  if (!spot) throw new Error(`Unknown spot: ${id}`)
  return spot
}

/** Returns the spot config for the given id, or the default spot if not found */
export function getSpotOrDefault(id: string): SpotConfig {
  return SPOTS.find(s => s.id === id) ?? getSpot(DEFAULT_SPOT_ID)
}
