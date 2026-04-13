// ─── Wind ──────────────────────────────────────────────────────────────────

export interface Wind {
  /** Meteorological direction in degrees (0=N, 90=E, 180=S, 270=W) */
  dir: number
  /** 16-point cardinal label derived from dir (e.g. "NNE", "SE") */
  dirLabel: string
  /** Wind speed */
  speed: number
  /** Unit for speed — always knots in v1 */
  unit: 'kn'
}

// ─── Swell ─────────────────────────────────────────────────────────────────

export interface Swell {
  /** Meteorological direction in degrees (direction FROM which swell arrives) */
  dir: number
  /** 16-point cardinal label derived from dir */
  dirLabel: string
  /** Significant wave height in metres */
  height: number
  /** Dominant wave period in seconds */
  period: number
  /** Unit for height — always metres in v1 */
  unit: 'm'
}

// ─── Forecast Hour ─────────────────────────────────────────────────────────

export interface ForecastHour {
  /** Hour of day (0–23) */
  hour: number
  wind: Wind
  swell: Swell
}

// ─── Forecast Day ──────────────────────────────────────────────────────────

export interface ForecastDay {
  /** ISO date string, e.g. "2026-04-12" */
  date: string
  hours: ForecastHour[]
}

// ─── Spot Forecast (root) ──────────────────────────────────────────────────

export interface SpotForecast {
  spot: {
    name: string
    lat: number
    lon: number
    /** Degrees from true North that the beach faces (used for offshore detection) */
    beachOrientation: number
    /** Compass cardinal label matching beachOrientation (e.g. "E") */
    facing: string
  }
  forecast: ForecastDay[]
  /** ISO 8601 timestamp of when this forecast was generated */
  generated: string
}
