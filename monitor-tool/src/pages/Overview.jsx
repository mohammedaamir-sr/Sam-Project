import { useContext } from 'react'
import { MonitorContext } from '../App'
import { Panel, Sparkline, UsageBar, StatusBadge, MetricValue, CircularGauge, AlertBadge } from '../components/UI'
import { formatBytes } from '../hooks/useMonitorData'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts'
import { Activity, Cpu, Database, Globe, Zap, TrendingUp, AlertTriangle } from 'lucide-react'

const CustomTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-panel border border-line px-3 py-2 text-xs font-mono">
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' ? p.value.toFixed(0) : p.value}</p>
      ))}
    </div>
  )
}

export default function Overview() {
  const { servers, services, alerts, sparklines, networkHistory, reqHistory, globalMetrics } = useContext(MonitorContext)

  const onlineCount  = servers.filter(s => s.status === 'online').length
  const criticalCount= servers.filter(s => s.status === 'critical').length
  const warningCount = servers.filter(s => s.status === 'warning').length
  const avgCpu = (servers.reduce((s, v) => s + v.cpu, 0) / servers.length).toFixed(1)
  const avgMem = (servers.reduce((s, v) => s + v.mem, 0) / servers.length).toFixed(1)
  const totalRps = services.reduce((s, v) => s + v.rps, 0).toLocaleString()
  const unackAlerts = alerts.filter(a => !a.ack)

  return (
    <div className="p-5 space-y-4 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[9px] text-muted tracking-[0.3em] uppercase mb-1">// system overview</p>
          <h1 className="font-display font-bold text-white text-2xl tracking-widest">NEXUS MONITOR</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-lime/10 border border-lime/30 px-3 py-1.5 rounded-sm">
            <span className="status-dot bg-lime animate-pulse-lime" />
            <span className="font-mono text-[10px] text-lime tracking-widest">ALL SYSTEMS LIVE</span>
          </div>
          <div className="font-mono text-[10px] text-muted bg-panel border border-line px-3 py-1.5 rounded-sm">
            UPDATE INTERVAL: <span className="text-cyan">1s</span>
          </div>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'TOTAL REQUESTS',      value: globalMetrics.totalRequests.toLocaleString(), icon: Globe,    color: 'text-cyan',  spark: sparklines.rps,    sparkColor: '#00f5ff' },
          { label: 'AVG CPU USAGE',        value: `${avgCpu}%`,                                  icon: Cpu,      color: 'text-amber', spark: sparklines.cpu,    sparkColor: '#ffaa00' },
          { label: 'AVG MEMORY',           value: `${avgMem}%`,                                  icon: Database, color: 'text-blue',  spark: sparklines.mem,    sparkColor: '#4488ff' },
          { label: 'ACTIVE CONNECTIONS',   value: globalMetrics.activeConnections.toLocaleString(), icon: Activity, color: 'text-lime',  spark: sparklines.network, sparkColor: '#aaff00' },
        ].map((kpi, i) => (
          <div
            key={kpi.label}
            className={`panel panel-corners p-4 animate-fade-up`}
            style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[9px] text-muted tracking-[0.2em]">{kpi.label}</span>
              <kpi.icon size={12} className={kpi.color} />
            </div>
            <p className={`font-display font-bold text-2xl font-mono ${kpi.color}`}>{kpi.value}</p>
            <div className="mt-2 -mx-1">
              <Sparkline data={kpi.spark} color={kpi.sparkColor} height={32} />
            </div>
          </div>
        ))}
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-12 gap-3">
        {/* Server status */}
        <div className="col-span-3 panel panel-corners p-4">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">SERVER HEALTH</p>
          <div className="flex justify-around mb-3">
            <CircularGauge value={Number(avgCpu)} color="#ffaa00" size={72} label="CPU" />
            <CircularGauge value={Number(avgMem)} color="#4488ff" size={72} label="MEM" />
          </div>
          <div className="space-y-2 border-t border-line pt-3">
            {[
              { label: 'ONLINE',   count: onlineCount,   color: 'text-lime',  dot: 'bg-lime' },
              { label: 'WARNING',  count: warningCount,  color: 'text-amber', dot: 'bg-amber' },
              { label: 'CRITICAL', count: criticalCount, color: 'text-red',   dot: 'bg-red' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`status-dot ${s.dot}`} />
                  <span className="font-mono text-[9px] text-soft tracking-widest">{s.label}</span>
                </div>
                <span className={`font-display font-bold text-base ${s.color}`}>{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Request chart */}
        <div className="col-span-6 panel panel-corners p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-mono text-[9px] text-muted tracking-[0.2em]">REQUESTS / SEC + ERRORS</p>
            <span className="font-mono text-[9px] text-cyan">{totalRps} RPS TOTAL</span>
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={reqHistory} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="rpsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00f5ff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="errGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff3355" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff3355" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="#1a2235" />
              <XAxis dataKey="t" hide />
              <YAxis tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTip />} />
              <Area type="monotone" dataKey="rps" name="RPS" stroke="#00f5ff" strokeWidth={1.5} fill="url(#rpsGrad)" dot={false} isAnimationActive={false} />
              <Area type="monotone" dataKey="errors" name="ERRORS" stroke="#ff3355" strokeWidth={1.5} fill="url(#errGrad)" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Right metrics */}
        <div className="col-span-3 panel panel-corners p-4 space-y-3">
          <p className="font-mono text-[9px] text-muted tracking-[0.2em]">SYSTEM METRICS</p>
          {[
            { label: 'ERROR RATE',   value: `${globalMetrics.errorRate}%`, color: globalMetrics.errorRate > 3 ? 'text-red' : globalMetrics.errorRate > 1.5 ? 'text-amber' : 'text-lime' },
            { label: 'P99 LATENCY',  value: `${globalMetrics.p99Latency}ms`, color: globalMetrics.p99Latency > 300 ? 'text-red' : globalMetrics.p99Latency > 150 ? 'text-amber' : 'text-cyan' },
            { label: 'BYTES IN',     value: formatBytes(globalMetrics.bytesIn),  color: 'text-blue' },
            { label: 'BYTES OUT',    value: formatBytes(globalMetrics.bytesOut), color: 'text-lime' },
          ].map(m => (
            <div key={m.label} className="bg-bg/60 border border-line px-3 py-2.5 rounded-sm">
              <p className="font-mono text-[9px] text-muted tracking-widest mb-1">{m.label}</p>
              <p className={`font-display font-bold text-lg font-mono ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-12 gap-3">
        {/* Network chart */}
        <div className="col-span-7 panel panel-corners p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-mono text-[9px] text-muted tracking-[0.2em]">NETWORK I/O (Mbps)</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5"><span className="w-2 h-0.5 bg-cyan inline-block" /><span className="font-mono text-[9px] text-soft">INBOUND</span></div>
              <div className="flex items-center gap-1.5"><span className="w-2 h-0.5 bg-lime inline-block" /><span className="font-mono text-[9px] text-soft">OUTBOUND</span></div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={networkHistory} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="inGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00f5ff" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#00f5ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="outGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#aaff00" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#aaff00" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="#1a2235" />
              <XAxis dataKey="t" hide />
              <YAxis tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTip />} />
              <Area type="monotone" dataKey="inbound" name="IN" stroke="#00f5ff" strokeWidth={1.5} fill="url(#inGrad)" dot={false} isAnimationActive={false} />
              <Area type="monotone" dataKey="outbound" name="OUT" stroke="#aaff00" strokeWidth={1.5} fill="url(#outGrad)" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Live alerts */}
        <div className="col-span-5 panel panel-corners p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-mono text-[9px] text-muted tracking-[0.2em]">LIVE ALERTS</p>
            {unackAlerts.length > 0 && (
              <span className="font-mono text-[9px] text-red animate-blink">{unackAlerts.length} UNACK</span>
            )}
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {alerts.slice(0, 8).map(alert => (
              <div key={alert.id} className={`flex items-start gap-2 px-2 py-1.5 rounded-sm border text-xs ${
                alert.ack ? 'border-line bg-bg/30 opacity-40' :
                alert.severity === 'critical' ? 'border-red/30 bg-red/5' :
                alert.severity === 'warning'  ? 'border-amber/30 bg-amber/5' :
                'border-cyan/20 bg-cyan/5'
              }`}>
                <AlertBadge severity={alert.severity} />
                <span className="font-body text-[10px] text-soft flex-1 leading-relaxed">{alert.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services strip */}
      <div className="panel panel-corners p-4">
        <p className="font-mono text-[9px] text-muted tracking-[0.2em] mb-3">SERVICE STATUS</p>
        <div className="grid grid-cols-8 gap-2">
          {services.map((svc, i) => (
            <div
              key={svc.id}
              className={`p-2.5 border rounded-sm text-center animate-fade-up`}
              style={{
                animationDelay: `${i * 50}ms`, animationFillMode: 'both',
                borderColor: svc.status === 'down' ? '#ff335540' : svc.status === 'degraded' ? '#ffaa0040' : '#1a2235',
                background: svc.status === 'down' ? '#ff335508' : svc.status === 'degraded' ? '#ffaa0008' : 'transparent',
              }}
            >
              <div className={`w-2 h-2 rounded-full mx-auto mb-1.5 ${
                svc.status === 'operational' ? 'bg-lime' :
                svc.status === 'degraded' ? 'bg-amber' : 'bg-red animate-pulse-red'
              }`} />
              <p className="font-mono text-[8px] text-soft leading-tight">{svc.name}</p>
              <p className={`font-display font-bold text-xs mt-1 ${
                svc.status === 'down' ? 'text-red' : svc.status === 'degraded' ? 'text-amber' : 'text-lime'
              }`}>{svc.status === 'down' ? 'DOWN' : `${svc.latency}ms`}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
