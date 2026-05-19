import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts'

// ── Status helpers ────────────────────────────────────────────────────────
export const statusColor = {
  online:      { dot: 'bg-lime', text: 'text-lime', border: 'border-lime/30', bg: 'bg-lime/10' },
  warning:     { dot: 'bg-amber', text: 'text-amber', border: 'border-amber/30', bg: 'bg-amber/10' },
  critical:    { dot: 'bg-red animate-pulse-red', text: 'text-red', border: 'border-red/30', bg: 'bg-red/10' },
  operational: { dot: 'bg-lime', text: 'text-lime', border: 'border-lime/30', bg: 'bg-lime/10' },
  degraded:    { dot: 'bg-amber animate-pulse-cyan', text: 'text-amber', border: 'border-amber/30', bg: 'bg-amber/10' },
  down:        { dot: 'bg-red animate-pulse-red', text: 'text-red', border: 'border-red/30', bg: 'bg-red/10' },
  offline:     { dot: 'bg-muted', text: 'text-muted', border: 'border-line', bg: 'bg-line/20' },
}

// ── Metric badge ──────────────────────────────────────────────────────────
export function MetricValue({ value, unit, color = 'text-cyan', size = 'text-2xl' }) {
  return (
    <span className={`font-display font-bold ${size} ${color} font-mono`}>
      {value}<span className="text-sm font-body opacity-60 ml-0.5">{unit}</span>
    </span>
  )
}

// ── Usage bar ─────────────────────────────────────────────────────────────
export function UsageBar({ value, max = 100, showLabel = true }) {
  const pct = Math.min((value / max) * 100, 100)
  const color = pct > 85 ? '#ff3355' : pct > 70 ? '#ffaa00' : '#00f5ff'
  return (
    <div>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="font-mono text-[10px] text-soft">{pct.toFixed(0)}%</span>
          <span className="font-mono text-[9px] text-muted">{value.toFixed(1)} / {max}</span>
        </div>
      )}
      <div className="meter-track">
        <div
          className="meter-fill"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}60` }}
        />
      </div>
    </div>
  )
}

// ── Mini sparkline ────────────────────────────────────────────────────────
export function Sparkline({ data, color = '#00f5ff', height = 40 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`sg-${color.replace('#','')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone" dataKey="v"
          stroke={color} strokeWidth={1.5}
          fill={`url(#sg-${color.replace('#','')})`}
          dot={false} isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Status badge ──────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const s = statusColor[status] || statusColor.offline
  return (
    <span className={`tag flex items-center gap-1.5 ${s.text} ${s.bg} border ${s.border}`}>
      <span className={`status-dot w-1.5 h-1.5 ${s.dot}`} />
      {status?.toUpperCase()}
    </span>
  )
}

// ── Panel ─────────────────────────────────────────────────────────────────
export function Panel({ children, className = '', title, titleRight, accent = false }) {
  return (
    <div className={`panel panel-corners p-4 ${accent ? 'shadow-cyan' : ''} ${className}`}>
      {title && (
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-xs font-semibold tracking-[0.2em] text-soft uppercase">{title}</h3>
          {titleRight && <div className="text-xs text-muted">{titleRight}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

// ── Circular gauge ────────────────────────────────────────────────────────
export function CircularGauge({ value, max = 100, color = '#00f5ff', size = 80, label }) {
  const pct = value / max
  const r = (size / 2) - 8
  const circ = 2 * Math.PI * r
  const dash = pct * circ
  const c = size / 2

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={c} cy={c} r={r} fill="none" stroke="#1a2235" strokeWidth="6" />
        <circle
          cx={c} cy={c} r={r} fill="none"
          stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 4px ${color}80)` }}
        />
      </svg>
      <div className="text-center -mt-14" style={{ position: 'relative' }}>
        <p className="font-display font-bold text-white text-sm font-mono">{value.toFixed(0)}%</p>
      </div>
      <div className="mt-10">
        {label && <p className="font-mono text-[9px] text-muted tracking-widest text-center uppercase">{label}</p>}
      </div>
    </div>
  )
}

// ── Alert badge ───────────────────────────────────────────────────────────
export function AlertBadge({ severity }) {
  const map = {
    critical: 'text-red bg-red/10 border-red/40',
    warning:  'text-amber bg-amber/10 border-amber/40',
    info:     'text-cyan bg-cyan/10 border-cyan/40',
  }
  return <span className={`tag border ${map[severity] || map.info}`}>{severity?.toUpperCase()}</span>
}

// ── Region badge ─────────────────────────────────────────────────────────
export function RegionBadge({ region }) {
  return (
    <span className="font-mono text-[9px] text-muted bg-line px-2 py-0.5 rounded-sm uppercase tracking-widest">
      {region}
    </span>
  )
}
