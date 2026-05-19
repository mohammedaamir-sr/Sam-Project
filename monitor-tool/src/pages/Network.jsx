import { useContext } from 'react'
import { MonitorContext } from '../App'
import { formatBytes } from '../hooks/useMonitorData'
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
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

export default function Network() {
  const { networkHistory, globalMetrics } = useContext(MonitorContext)

  const avgIn  = networkHistory.reduce((s, d) => s + d.inbound, 0) / networkHistory.length
  const avgOut = networkHistory.reduce((s, d) => s + d.outbound, 0) / networkHistory.length
  const peakIn = Math.max(...networkHistory.map(d => d.inbound))

  return (
    <div className="p-5 space-y-4 animate-fade-up">
      <div>
        <p className="font-mono text-[9px] text-muted tracking-[0.3em] mb-1">// network</p>
        <h1 className="font-display font-bold text-white text-2xl tracking-widest">NETWORK</h1>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'AVG INBOUND',   value: `${avgIn.toFixed(0)} Mbps`,  color: 'text-cyan' },
          { label: 'AVG OUTBOUND',  value: `${avgOut.toFixed(0)} Mbps`, color: 'text-lime' },
          { label: 'PEAK INBOUND',  value: `${peakIn.toFixed(0)} Mbps`, color: 'text-amber' },
          { label: 'TOTAL BYTES IN',value: formatBytes(globalMetrics.bytesIn), color: 'text-blue' },
        ].map(s => (
          <div key={s.label} className="panel panel-corners px-4 py-3">
            <p className="font-mono text-[9px] text-muted tracking-widest mb-1">{s.label}</p>
            <p className={`font-display font-bold text-xl ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main chart */}
      <div className="panel panel-corners p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em]">BANDWIDTH (Mbps) — LIVE 60s WINDOW</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-cyan inline-block rounded" /><span className="font-mono text-[9px] text-soft">INBOUND</span></div>
            <div className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-lime inline-block rounded" /><span className="font-mono text-[9px] text-soft">OUTBOUND</span></div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={networkHistory} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="ni" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#00f5ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="no" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#aaff00" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#aaff00" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 6" stroke="#1a2235" />
            <XAxis dataKey="t" hide />
            <YAxis tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="inbound" name="IN" stroke="#00f5ff" strokeWidth={2} fill="url(#ni)" dot={false} isAnimationActive={false} />
            <Area type="monotone" dataKey="outbound" name="OUT" stroke="#aaff00" strokeWidth={2} fill="url(#no)" dot={false} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Two charts side by side */}
      <div className="grid grid-cols-2 gap-3">
        <div className="panel panel-corners p-4">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">INBOUND DISTRIBUTION</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={networkHistory.slice(-20)} margin={{ top: 0, right: 0, bottom: 0, left: -20 }} barSize={8}>
              <CartesianGrid strokeDasharray="2 6" stroke="#1a2235" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="inbound" name="IN" fill="#00f5ff" opacity={0.7} radius={[2, 2, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel panel-corners p-4">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">OUTBOUND DISTRIBUTION</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={networkHistory.slice(-20)} margin={{ top: 0, right: 0, bottom: 0, left: -20 }} barSize={8}>
              <CartesianGrid strokeDasharray="2 6" stroke="#1a2235" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="outbound" name="OUT" fill="#aaff00" opacity={0.7} radius={[2, 2, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Connections table */}
      <div className="panel panel-corners p-4">
        <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">ACTIVE CONNECTIONS BY REGION</p>
        <div className="space-y-2">
          {[
            { region: 'ap-south-1 (Mumbai)',   connections: 1842, bandwidth: 324, pct: 42 },
            { region: 'us-east-1 (Virginia)',  connections: 2210, bandwidth: 518, pct: 58 },
            { region: 'eu-west-1 (Dublin)',    connections: 987,  bandwidth: 178, pct: 31 },
          ].map(r => (
            <div key={r.region} className="flex items-center gap-4">
              <p className="font-mono text-[10px] text-soft w-44 flex-shrink-0">{r.region}</p>
              <div className="flex-1 h-2 bg-line rounded-sm overflow-hidden">
                <div
                  className="h-full bg-cyan/70 rounded-sm transition-all duration-500"
                  style={{ width: `${r.pct}%`, boxShadow: '0 0 6px #00f5ff60' }}
                />
              </div>
              <p className="font-mono text-[10px] text-cyan w-16 text-right">{r.connections.toLocaleString()}</p>
              <p className="font-mono text-[10px] text-muted w-20 text-right">{r.bandwidth} Mbps</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
