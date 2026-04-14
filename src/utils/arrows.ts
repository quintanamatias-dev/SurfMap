/**
 * Builds the inner HTML string for a Leaflet DivIcon arrow marker.
 *
 * Design:
 *   ┌─────────────────┐
 *   │   ↑ (rotated)   │  ← SVG arrow rotated by CSS transform
 *   │   11° · N       │  ← degree number + cardinal label below
 *   └─────────────────┘
 *
 * The arrow points in the direction the wind/swell is TRAVELLING TO
 * (rotation already pre-computed by `degreesToArrowRotation`).
 *
 * @param rotationDeg - CSS rotation angle in degrees (use degreesToArrowRotation)
 * @param dirDeg      - Original meteorological degree (displayed as number)
 * @param label       - Cardinal label (e.g. "NNE", "SE")
 * @param speed       - Speed string with unit (e.g. "9 kn" or "1.7 m")
 * @param color       - CSS color for the arrow and label (e.g. "#60a5fa" blue)
 * @deprecated Use buildWindArrowHTML or buildSwellArrowHTML instead.
 */
export function buildArrowHTML(
  rotationDeg: number,
  dirDeg: number,
  label: string,
  speed: string,
  color: string,
): string {
  return `
    <div class="surf-arrow-icon" style="color: ${color};">
      <div class="arrow-svg" style="transform: rotate(${rotationDeg}deg); line-height: 0;">
        <svg
          width="28"
          height="28"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <!-- Arrow shaft -->
          <line x1="14" y1="24" x2="14" y2="6" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Arrow head (pointing up in default 0° orientation) -->
          <polyline points="8,12 14,4 20,12" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
        </svg>
      </div>
      <div class="arrow-label" style="color: ${color};">
        ${dirDeg}° ${label}
      </div>
      <div class="arrow-label" style="color: ${color}; opacity: 0.85;">
        ${speed}
      </div>
    </div>
  `.trim()
}

/**
 * Builds the inner HTML for a wind arrow DivIcon.
 *
 * Design: single bold arrow with filled head, circular dark backdrop, glow.
 * Color token: #93C5FD (blue-300)
 *
 * @param rotationDeg - CSS rotation angle in degrees (use degreesToArrowRotation)
 * @param dirDeg      - Original meteorological degree (displayed as number)
 * @param label       - Cardinal label (e.g. "NNE", "SE")
 * @param speed       - Speed string with unit (e.g. "9kn")
 */
export function buildWindArrowHTML(
  rotationDeg: number,
  dirDeg: number,
  label: string,
  speed: string,
): string {
  return `
    <div class="surf-arrow-icon" style="position:relative; display:flex; flex-direction:column; align-items:center; width:60px;">
      <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-60%);
        width:44px; height:44px; border-radius:50%;
        background:rgba(0,0,0,0.35); backdrop-filter:blur(2px);"></div>
      <div style="transform:rotate(${rotationDeg}deg); position:relative; z-index:1; line-height:0;">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <path d="M18 30 L18 8 M10 16 L18 6 L26 16" stroke="#93C5FD" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.3"/>
          <line x1="18" y1="30" x2="18" y2="10" stroke="#93C5FD" stroke-width="3" stroke-linecap="round"/>
          <polygon points="18,4 26,18 10,18" fill="#93C5FD"/>
        </svg>
      </div>
      <div class="arrow-label" style="color:#93C5FD; margin-top:26px; position:relative; z-index:1;">${dirDeg}° ${label}</div>
      <div class="arrow-label" style="color:#93C5FD; opacity:0.8; position:relative; z-index:1;">${speed}</div>
    </div>
  `.trim()
}

/**
 * Builds the inner HTML for a swell arrow DivIcon.
 *
 * Design: three-arrow wave train — leader full opacity, middle 0.6, tail 0.3.
 * Color token: #F97316 (orange-500)
 *
 * @param rotationDeg - CSS rotation angle in degrees (use degreesToArrowRotation)
 * @param dirDeg      - Original meteorological degree (displayed as number)
 * @param label       - Cardinal label (e.g. "NNE", "SE")
 * @param height      - Height string with unit (e.g. "1.7m")
 */
export function buildSwellArrowHTML(
  rotationDeg: number,
  dirDeg: number,
  label: string,
  height: string,
): string {
  return `
    <div class="surf-arrow-icon" style="display:flex; flex-direction:column; align-items:center; width:60px;">
      <div style="transform:rotate(${rotationDeg}deg); line-height:0;">
        <svg width="40" height="65" viewBox="0 0 40 65" fill="none">
          <line x1="20" y1="22" x2="20" y2="6" stroke="#F97316" stroke-width="3" stroke-linecap="round"/>
          <polygon points="20,2 28,14 12,14" fill="#F97316"/>
          <g opacity="0.6">
            <line x1="20" y1="40" x2="20" y2="26" stroke="#F97316" stroke-width="2.5" stroke-linecap="round"/>
            <polygon points="20,22 27,32 13,32" fill="#F97316"/>
          </g>
          <g opacity="0.3">
            <line x1="20" y1="58" x2="20" y2="44" stroke="#F97316" stroke-width="2" stroke-linecap="round"/>
            <polygon points="20,40 26,50 14,50" fill="#F97316"/>
          </g>
        </svg>
      </div>
      <div class="arrow-label" style="color:#F97316; margin-top:4px;">${dirDeg}° ${label}</div>
      <div class="arrow-label" style="color:#F97316; opacity:0.85;">${height}</div>
    </div>
  `.trim()
}
