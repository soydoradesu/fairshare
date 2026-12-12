const heights = [
  [0, 0, 1, 0, 1, 0, 1, 2, 1, 0, 0, 0],
  [0, 1, 2, 1, 0, 0, 2, 4, 2, 1, 1, 0],
  [1, 1, 3, 2, 0, 1, 3, 5, 1, 2, 0, 1],
  [0, 2, 1, 0, 1, 3, 2, 1, 1, 3, 1, 0],
  [1, 0, 1, 2, 1, 2, 4, 2, 1, 0, 0, 1],
  [0, 1, 0, 1, 0, 1, 2, 1, 0, 1, 1, 0],
  [0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0],
]
const colors = [
  ['#fff', '#dddff7', '#f4f4ff'],
  ['#d6d4ff', '#aaa8fa', '#bebcff'],
  ['#aaa3ff', '#7a71f4', '#958bff'],
  ['#8275ff', '#5644de', '#6b5af4'],
  ['#6556fb', '#3b29b8', '#4b3cde'],
  ['#5445f0', '#2f1da3', '#402fd2'],
]
export function Hero() {
  return (
    <svg className="hero-art" aria-hidden="true" viewBox="0 0 480 290">
      <defs>
        <pattern id="grid" width="48" height="24" patternUnits="userSpaceOnUse">
          <path fill="none" stroke="#b8b6ef" strokeWidth=".8" d="M0 0l48 24M0 24L48 0" />
        </pattern>
        <radialGradient id="fade">
          <stop stopColor="#918cff" stopOpacity=".8" />
          <stop offset="1" stopColor="#918cff" stopOpacity="0" />
        </radialGradient>
        <mask id="mask">
          <ellipse cx="240" cy="145" rx="345" ry="160" fill="url(#fade)" />
        </mask>
      </defs>
      <rect x="-100" width="700" height="300" fill="url(#grid)" mask="url(#mask)" />
      <ellipse cx="246" cy="175" rx="220" ry="95" fill="url(#fade)" opacity=".55" />
      <g strokeWidth=".7" strokeLinejoin="round">
        {heights.map((row, j) =>
          row.map((level, i) => {
            const h = [4, 10, 20, 36, 57, 82][level]
            const [top, l, r] = colors[level]
            return (
              <g
                key={j * row.length + i}
                transform={`translate(${300 + (j - i) * 24} ${48 + (j + i) * 12 - h})`}
              >
                <path d={`M-21 0l21 10.5v${h}l-21 -10.5Z`} fill={l} stroke={l} />
                <path d={`M21 0l-21 10.5v${h}l21 -10.5Z`} fill={r} stroke={l} />
                <path
                  d="M-21 0L0 -10.5L21 0L0 10.5Z"
                  fill={top}
                  stroke={level ? '#ffffff88' : '#dcdbf9'}
                />
              </g>
            )
          }),
        )}
      </g>
    </svg>
  )
}
