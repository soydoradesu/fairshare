export function HeroGraph() {
  return (
    <svg className="hero-graph" viewBox="0 0 260 92" aria-hidden="true">
      <path className="graph-grid" d="M6 17h248M6 45h248M6 73h248" />
      <path className="graph-line" d="M8 68c20-1 22-36 43-34s20 27 41 24 25-37 46-36 19 20 40 19 22-23 41-22 24 14 34 11" />
      <circle className="graph-point" cx="51" cy="34" r="6" />
      <circle className="graph-point" cx="92" cy="58" r="6" />
      <circle className="graph-point" cx="138" cy="22" r="6" />
      <circle className="graph-point" cx="178" cy="41" r="6" />
      <circle className="graph-point" cx="219" cy="19" r="6" />
      <circle className="graph-focus" cx="253" cy="30" r="15" />
      <circle className="graph-point graph-point-focus" cx="253" cy="30" r="6" />
    </svg>
  )
}

export function HeroContours() {
  return (
    <svg className="hero-contours" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
      <path d="M-30 145C85 290 205 286 345 270S510 210 610 245s125 65 240 40 169-81 247-31 112 73 165 40" />
      <path d="M-20 175C80 307 222 309 348 290s166-58 266-24 130 63 238 37 166-77 249-28 112 70 165 34" />
    </svg>
  )
}
