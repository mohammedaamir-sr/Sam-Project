import { useContext, useState } from 'react'
import { MonitorContext } from '../App'
import { AlertBadge } from '../components/UI'
import { Bell, CheckCheck, Trash2, Filter } from 'lucide-react'

function timeAgo(isoStr) {
  const diff = Date.now() - new Date(isoStr).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60)  return `${s}s ago`
  if (s < 3600) return `${Math.floor(s/60)}m ago`
  return `${Math.floor(s/3600)}h ago`
}

export default function Alerts() {
  const { alerts, acknowledgeAlert, dismissAlert } = useContext(MonitorContext)
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? alerts
    : filter === 'unack' ? alerts.filter(a => !a.ack)
    : alerts.filter(a => a.severity === filter)

  const critCount  = alerts.filter(a => a.severity === 'critical' && !a.ack).length
  const warnCount  = alerts.filter(a => a.severity === 'warning'  && !a.ack).length
  const infoCount  = alerts.filter(a => a.severity === 'info'     && !a.ack).length

  return (
    <div className="p-5 space-y-4 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[9px] text-muted tracking-[0.3em] mb-1">// alerts</p>
          <h1 className="font-display font-bold text-white text-2xl tracking-widest">ALERTS</h1>
        </div>
        <div className="flex items-center gap-2">
          <Bell size={14} className={alerts.filter(a=>!a.ack).length > 0 ? 'text-red animate-pulse-red' : 'text-muted'} />
          <span className="font-mono text-[10px] text-soft">{alerts.filter(a=>!a.ack).length} unacknowledged</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'CRITICAL', count: critCount, color: 'text-red',   bg: 'bg-red/10 border-red/30' },
          { label: 'WARNING',  count: warnCount, color: 'text-amber', bg: 'bg-amber/10 border-amber/30' },
          { label: 'INFO',     count: infoCount, color: 'text-cyan',  bg: 'bg-cyan/10 border-cyan/30' },
          { label: 'TOTAL',    count: alerts.length, color: 'text-soft', bg: 'border-line' },
        ].map(s => (
          <div key={s.label} className={`panel panel-corners px-4 py-3 border ${s.bg}`}>
            <p className="font-mono text-[9px] text-muted tracking-widest mb-1">{s.label}</p>
            <p className={`font-display font-bold text-3xl ${s.color}`}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter size={12} className="text-muted" />
        <div className="flex items-center gap-1 bg-panel border border-line p-1 rounded-sm">
          {['all','unack','critical','warning','info'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-sm font-mono text-[9px] tracking-widest uppercase transition-all ${
                filter === f
                  ? f === 'critical' ? 'bg-red/20 text-red' : f === 'warning' ? 'bg-amber/20 text-amber' : 'bg-cyan/20 text-cyan'
                  : 'text-muted hover:text-soft'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={() => filtered.filter(a=>!a.ack).forEach(a => acknowledgeAlert(a.id))}
          className="flex items-center gap-1.5 px-3 py-1.5 border border-line text-muted hover:text-lime hover:border-lime/40 font-mono text-[9px] tracking-widest rounded-sm transition-all"
        >
          <CheckCheck size={11} /> ACK ALL
        </button>
      </div>

      {/* Alert list */}
      <div className="panel panel-corners overflow-hidden">
        <div className="border-b border-line px-4 py-2 grid grid-cols-12">
          {['TIME', 'SEVERITY', 'MESSAGE', ''].map((h, i) => (
            <p key={i} className={`font-mono text-[8px] text-muted tracking-widest uppercase ${i === 0 ? 'col-span-1' : i === 1 ? 'col-span-1' : i === 2 ? 'col-span-9' : 'col-span-1'}`}>{h}</p>
          ))}
        </div>
        <div className="divide-y divide-line max-h-[500px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <CheckCheck size={24} className="mx-auto text-lime mb-2" />
              <p className="font-mono text-[10px] text-soft">NO ALERTS MATCHING FILTER</p>
            </div>
          ) : (
            filtered.map((alert, i) => (
              <div
                key={alert.id}
                className={`grid grid-cols-12 px-4 py-3 items-center gap-2 animate-slide-in transition-all group ${
                  alert.ack ? 'opacity-40' :
                  alert.severity === 'critical' ? 'bg-red/5 hover:bg-red/10' :
                  alert.severity === 'warning'  ? 'bg-amber/5 hover:bg-amber/10' :
                  'hover:bg-cyan/5'
                }`}
                style={{ animationDelay: `${i * 30}ms`, animationFillMode: 'both' }}
              >
                <div className="col-span-1">
                  <p className="font-mono text-[9px] text-muted">{timeAgo(alert.time)}</p>
                </div>
                <div className="col-span-1">
                  <AlertBadge severity={alert.severity} />
                </div>
                <div className="col-span-9">
                  <p className="font-body text-xs text-text">{alert.msg}</p>
                </div>
                <div className="col-span-1 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition justify-end">
                  {!alert.ack && (
                    <button onClick={() => acknowledgeAlert(alert.id)} className="p-1 rounded hover:bg-lime/20 text-muted hover:text-lime transition" title="Acknowledge">
                      <CheckCheck size={11} />
                    </button>
                  )}
                  <button onClick={() => dismissAlert(alert.id)} className="p-1 rounded hover:bg-red/20 text-muted hover:text-red transition" title="Dismiss">
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
