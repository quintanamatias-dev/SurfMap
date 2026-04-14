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
  /**
   * Manual arrow positions [lat, lon] for wind and swell markers.
   * Placed in the ocean in front of the beach, close enough to be visually
   * associated with the spot but not on top of land.
   */
  arrows: {
    wind: [number, number]
    swell: [number, number]
  }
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
    arrows: {
      wind:  [-28.126, -48.634],
      swell: [-28.132, -48.633],
    },
  },
  {
    id: 'el-emir',
    name: 'El Emir',
    windguruId: 405892,
    // El Emir: playa en la costa SE de la península, frente al Río de la Plata / Atlántico
    lat: -34.9629,
    lon: -54.9404,
    zoom: 15,
    beachOrientation: 135,
    facing: 'SE',
    utcOffset: -3,
    // Flechas confirmadas por click en el mapa (lat -34.96348, lon -54.93812)
    arrows: {
      wind:  [-34.9630, -54.9385],  // ligeramente al norte del click
      swell: [-34.9640, -54.9377],  // ligeramente al sur/este del click
    },
  },
  {
    id: 'la-olla-los-dedos',
    name: 'La Olla / Los Dedos',
    windguruId: 37685,
    // La Olla: playa en forma de U, Los Dedos (escultura de la mano) en el extremo sur
    lat: -34.9579,
    lon: -54.9373,
    zoom: 15,
    beachOrientation: 70,
    facing: 'NE',
    utcOffset: -3,
    // Flechas en el agua al NE de la playa, lado Atlántico
    arrows: {
      wind:  [-34.9545, -54.9285],
      swell: [-34.9530, -54.9265],
    },
  },
  {
    id: 'la-plage',
    name: 'La Plage',
    windguruId: 405896,
    // La Plage: playa en parada 12 de La Brava (lado Atlántico de la península), mira al E
    lat: -34.9380,
    lon: -54.9150,
    zoom: 15,
    beachOrientation: 90,
    facing: 'E',
    utcOffset: -3,
    // Flechas en el agua al este de la playa
    arrows: {
      wind:  [-34.9380, -54.9080],
      swell: [-34.9390, -54.9060],
    },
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
