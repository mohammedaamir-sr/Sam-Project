import { useContext } from 'react'
import { MonitorContext } from '../App'
import { StatusBadge } from '../components/UI'
import { Activity, TrendingUp, Clock, Zap } from 'lucide-react'
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts'

export default function Services() {
  const { services } = useContext(MonitorContext)

  const operational = services.filter(s => s.status === 'operational').length
  const degraded    = services.filter(s => s.status === 'degraded').length
  const down        = services.filter(s => s.status === 'down').length

  return (
    <div className="p-5 space-y-4 animate-fade-up">
      <div>
        <p className="font-mono text-[9px] text-muted tracking-[0.3em] mb-1">// services</p>
        <h1 className="font-display font-bold text-white text-2xl tracking-widest">SERVICES</h1>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'OPERATIONAL', count: operational, color: 'text-lime', bg: 'bg-lime/10 border-lime/30' },
          { label: 'DEGRADED',    count: degraded,    color: 'text-amber', bg: 'bg-amber/10 border-amber/30' },
          { label: 'DOWN',        count: down,        color: 'text-red',   bg: 'bg-red/10 border-red/30' },
        ].map(s => (
          <div key={s.label} className={`panel panel-corners px-4 py-3 border ${s.bg} flex items-center gap-4`}>
            <p className={`font-display font-bold text-4xl ${s.color}`}>{s.count}</p>
            <div>
              <p className="font-mono text-[9px] text-muted tracking-widest">{s.label}</p>
              <p className="font-mono text-[9px] text-soft">out of {services.length} services</p>
            </div>
          </div>
        ))}
      </div>

      {/* Service cards */}
      <div className="grid grid-cols-2 gap-3">
        {services.map((svc, i) => (
          <div
            key={svc.id}
            className={`panel panel-corners p-4 animate-fade-up transition-all hover:border-cyan/30 ${
              svc.status === 'down' ? 'border-red/40 bg-red/5' : svc.status === 'degraded' ? 'border-amber/30 bg-amber/5' : ''
            }`}
            style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-display font-semibold text-white text-sm tracking-wide">{svc.name}</p>
                <p className="font-mono text-[9px] text-muted mt-0.5">{svc.id}</p>
              </div>
              <StatusBadge status={svc.status} />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-bg/60 border border-line px-2 py-2 rounded-sm">
                <div className="flex items-center gap-1 mb-1">
                  <Clock size={8} className="text-muted" />
                  <p className="font-mono text-[8px] text-muted">LATENCY</p>
                </div>
                <p className={`font-display font-bold text-base ${
                  svc.status === 'down' ? 'text-red' :
                  svc.latency > 200 ? 'text-amber' : 'text-cyan'
                }`}>
                  {svc.status === 'down' ? '—' : `${svc.latency}ms`}
                </p>
              </div>
              <div className="bg-bg/60 border border-line px-2 py-2 rounded-sm">
                <div className="flex items-center gap-1 mb-1">
                  <Activity size={8} className="text-muted" />
                  <p className="font-mono text-[8px] text-muted">RPS</p>
                </div>
                <p className="font-display font-bold text-base text-lime">
                  {svc.rps.toLocaleString()}
                </p>
              </div>
              <div className="bg-bg/60 border border-line px-2 py-2 rounded-sm">
                <div className="flex items-center gap-1 mb-1">
                  <TrendingUp size={8} className="text-muted" />
                  <p className="font-mono text-[8px] text-muted">UPTIME</p>
                </div>
                <p className={`font-display font-bold text-base ${
                  svc.uptime > 99.9 ? 'text-lime' : svc.uptime > 99 ? 'text-amber' : 'text-red'
                }`}>
                  {svc.uptime.toFixed(2)}%
                </p>
              </div>
            </div>

            {/* Uptime bar */}
            <div className="mt-3">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 30 }, (_, i) => {
                  const ok = Math.random() > (svc.status === 'down' ? 0.5 : svc.status === 'degraded' ? 0.1 : 0.02)
                  return (
                    <div
                      key={i}
                      className="flex-1 h-4 rounded-sm"
                      style={{ background: ok ? (svc.status === 'operational' ? '#aaff0060' : '#ffaa0060') : '#ff335560' }}
                    />
                  )
                })}
              </div>
              <p className="font-mono text-[8px] text-muted mt-1">Last 30 health checks</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
