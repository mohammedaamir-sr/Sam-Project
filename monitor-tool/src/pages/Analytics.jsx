import { useContext } from 'react'
import { MonitorContext } from '../App'
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts'

const Tip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-panel border border-line px-3 py-2 text-xs font-mono">
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</p>
      ))}
    </div>
  )
}

const HOURS = Array.from({ length: 24 }, (_, i) => ({
  h: `${String(i).padStart(2,'0')}:00`,
  rps:    Math.round(500 + Math.sin(i / 24 * Math.PI * 2) * 400 + Math.random() * 200),
  errors: Math.round(5  + Math.sin(i / 24 * Math.PI * 2) * 10  + Math.random() * 8),
  latency: Math.round(80 + Math.cos(i / 24 * Math.PI * 2) * 40 + Math.random() * 20),
}))

const STATUS_CODES = [
  { code: '2xx', value: 84, color: '#aaff00' },
  { code: '3xx', value: 9,  color: '#4488ff' },
  { code: '4xx', value: 5,  color: '#ffaa00' },
  { code: '5xx', value: 2,  color: '#ff3355' },
]

const RADAR_DATA = [
  { metric: 'CPU',      A: 68 },
  { metric: 'Memory',   A: 74 },
  { metric: 'Disk I/O', A: 45 },
  { metric: 'Network',  A: 82 },
  { metric: 'Latency',  A: 55 },
  { metric: 'Errors',   A: 22 },
]

export default function Analytics() {
  const { reqHistory, globalMetrics } = useContext(MonitorContext)

  return (
    <div className="p-5 space-y-4 animate-fade-up">
      <div>
        <p className="font-mono text-[9px] text-muted tracking-[0.3em] mb-1">// analytics</p>
        <h1 className="font-display font-bold text-white text-2xl tracking-widest">ANALYTICS</h1>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: 'TOTAL REQUESTS',     value: globalMetrics.totalRequests.toLocaleString(), color: 'text-cyan' },
          { label: 'ERROR RATE',         value: `${globalMetrics.errorRate}%`,                color: globalMetrics.errorRate > 3 ? 'text-red' : 'text-lime' },
          { label: 'P99 LATENCY',        value: `${globalMetrics.p99Latency}ms`,              color: 'text-amber' },
          { label: 'ACTIVE CONNECTIONS', value: globalMetrics.activeConnections.toLocaleString(), color: 'text-blue' },
          { label: 'SUCCESS RATE',       value: `${(100 - globalMetrics.errorRate).toFixed(1)}%`, color: 'text-lime' },
        ].map(s => (
          <div key={s.label} className="panel panel-corners px-4 py-3">
            <p className="font-mono text-[9px] text-muted tracking-widest mb-1">{s.label}</p>
            <p className={`font-display font-bold text-xl font-mono ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* 24h traffic chart */}
      <div className="panel panel-corners p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em]">24-HOUR TRAFFIC PATTERN (today)</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-cyan inline-block rounded" /><span className="font-mono text-[9px] text-soft">RPS</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-red inline-block rounded" /><span className="font-mono text-[9px] text-soft">ERRORS</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-amber inline-block rounded dashed" style={{borderTop:'1px dashed'}} /><span className="font-mono text-[9px] text-soft">LATENCY</span></div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <ComposedChart data={HOURS} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="2 6" stroke="#1a2235" />
            <XAxis dataKey="h" tick={{ fill: '#4a5568', fontSize: 8, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} interval={3} />
            <YAxis yAxisId="l" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="r" orientation="right" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Bar yAxisId="l" dataKey="rps" name="RPS" fill="#00f5ff" opacity={0.3} barSize={6} radius={[1,1,0,0]} isAnimationActive={false} />
            <Line yAxisId="l" type="monotone" dataKey="errors" name="ERRORS" stroke="#ff3355" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            <Line yAxisId="r" type="monotone" dataKey="latency" name="LATENCY(ms)" stroke="#ffaa00" strokeWidth={1.5} strokeDasharray="4 2" dot={false} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-3 gap-3">
        {/* Pie */}
        <div className="panel panel-corners p-4">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">HTTP STATUS CODES</p>
          <div className="flex items-center gap-4">
            <PieChart width={100} height={100}>
              <Pie data={STATUS_CODES} cx={50} cy={50} innerRadius={28} outerRadius={45} dataKey="value" paddingAngle={2} isAnimationActive={false}>
                {STATUS_CODES.map((s, i) => <Cell key={i} fill={s.color} opacity={0.85} />)}
              </Pie>
            </PieChart>
            <div className="space-y-2">
              {STATUS_CODES.map(s => (
                <div key={s.code} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
                  <span className="font-mono text-[10px] text-soft">{s.code}</span>
                  <span className="font-display font-bold text-xs ml-1" style={{ color: s.color }}>{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Radar */}
        <div className="panel panel-corners p-4">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-2">RESOURCE UTILISATION RADAR</p>
          <ResponsiveContainer width="100%" height={160}>
            <RadarChart data={RADAR_DATA} margin={{ top: 0, right: 20, bottom: 0, left: 20 }}>
              <PolarGrid stroke="#1a2235" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#4a5568', fontSize: 8, fontFamily: 'IBM Plex Mono' }} />
              <Radar dataKey="A" stroke="#00f5ff" fill="#00f5ff" fillOpacity={0.15} strokeWidth={1.5} isAnimationActive={false} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Live req/err */}
        <div className="panel panel-corners p-4">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">LIVE REQUESTS (last 30s)</p>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={reqHistory} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00f5ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 6" stroke="#1a2235" />
              <XAxis dataKey="t" hide />
              <YAxis tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="rps" name="RPS" stroke="#00f5ff" strokeWidth={1.5} fill="url(#rg2)" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2">
            <span className="font-mono text-[9px] text-muted">CURRENT</span>
            <span className="font-display font-bold text-cyan font-mono text-sm">
              {reqHistory[reqHistory.length - 1]?.rps.toFixed(0)} RPS
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
