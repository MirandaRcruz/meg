// Circular SVG gauge for temperature or humidity
export default function Gauge({ value, min, max, unit, label, color = 'green', size = 140 }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const pct = value != null ? Math.min(Math.max((value - min) / (max - min), 0), 1) : 0
  const offset = circumference * (1 - pct * 0.75)

  const colorMap = {
    green: { stroke: '#22c55e', text: '#4ade80', bg: '#052e16' },
    sky: { stroke: '#38bdf8', text: '#7dd3fc', bg: '#082f49' },
    amber: { stroke: '#fbbf24', text: '#fde68a', bg: '#451a03' },
    red: { stroke: '#f87171', text: '#fca5a5', bg: '#450a0a' },
  }

  const c = colorMap[color] || colorMap.green

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size} viewBox="0 0 120 120">
        {/* Background arc */}
        <circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke="#1e293b"
          strokeWidth="10"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeDashoffset={circumference * 0.125}
          strokeLinecap="round"
          transform="rotate(135 60 60)"
        />
        {/* Value arc */}
        <circle
          cx="60" cy="60" r={radius}
          fill="none"
          stroke={value != null ? c.stroke : '#1e293b'}
          strokeWidth="10"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeDashoffset={value != null ? offset : circumference * 0.75 + circumference * 0.125}
          strokeLinecap="round"
          transform="rotate(135 60 60)"
          className="gauge-ring"
          style={{ filter: value != null ? `drop-shadow(0 0 6px ${c.stroke}80)` : 'none' }}
        />
        {/* Center text */}
        <text x="60" y="56" textAnchor="middle" fontSize="20" fontWeight="700" fill={value != null ? c.text : '#475569'}>
          {value != null ? (typeof value === 'number' ? value.toFixed(1) : value) : '--'}
        </text>
        <text x="60" y="72" textAnchor="middle" fontSize="10" fill="#64748b">
          {unit}
        </text>
      </svg>
      <p className="text-xs text-slate-400 font-medium -mt-1">{label}</p>
    </div>
  )
}
