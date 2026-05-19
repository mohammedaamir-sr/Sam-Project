import { useContext, useState } from 'react'
import { MonitorContext } from '../App'
import { Panel, UsageBar, StatusBadge, RegionBadge } from '../components/UI'
import { Server, ChevronDown, ChevronRight, Cpu, HardDrive, MemoryStick } from 'lucide-react'

export default function Servers() {
  const { servers } = useContext(MonitorContext)
  const [expanded, setExpanded] = useState(null)
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? servers : servers.filter(s => s.status === filter)

  return (
    <div className="p-5 space-y-4 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[9px] text-muted tracking-[0.3em] mb-1">// infrastructure</p>
          <h1 className="font-display font-bold text-white text-2xl tracking-widest">SERVERS</h1>
        </div>
        <div className="flex items-center gap-1 bg-panel border border-line p-1 rounded-sm">
          {['all','online','warning','critical'].map(f => (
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
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'TOTAL SERVERS',  value: servers.length,                                   color: 'text-cyan' },
          { label: 'ONLINE',         value: servers.filter(s=>s.status==='online').length,    color: 'text-lime' },
          { label: 'WARNING',        value: servers.filter(s=>s.status==='warning').length,   color: 'text-amber' },
          { label: 'CRITICAL',       value: servers.filter(s=>s.status==='critical').length,  color: 'text-red' },
        ].map(s => (
          <div key={s.label} className="panel panel-corners px-4 py-3 flex items-center gap-3">
            <Server size={16} className={s.color} />
            <div>
              <p className="font-mono text-[9px] text-muted tracking-widest">{s.label}</p>
              <p className={`font-display font-bold text-xl ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Server table */}
      <div className="panel panel-corners overflow-hidden">
        <div className="border-b border-line px-4 py-2.5 grid grid-cols-12 gap-2">
          {['SERVER', 'REGION', 'ROLE', 'STATUS', 'CPU', 'MEMORY', 'DISK', 'LATENCY', 'REQ/MIN', ''].map((h, i) => (
            <p key={i} className={`font-mono text-[8px] text-muted tracking-widest uppercase ${i === 9 ? 'col-span-1' : i >= 4 ? 'col-span-1' : i === 0 ? 'col-span-2' : 'col-span-1'}`}>
              {h}
            </p>
          ))}
        </div>

        <div className="divide-y divide-line">
          {filtered.map((srv, idx) => (
            <div key={srv.id}>
              <div
                className={`grid grid-cols-12 gap-2 px-4 py-3 items-center cursor-pointer hover:bg-cyan/5 transition-all animate-slide-in ${
                  srv.status === 'critical' ? 'bg-red/5' : srv.status === 'warning' ? 'bg-amber/5' : ''
                }`}
                style={{ animationDelay: `${idx * 40}ms`, animationFillMode: 'both' }}
                onClick={() => setExpanded(expanded === srv.id ? null : srv.id)}
              >
                {/* Name */}
                <div className="col-span-2 flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    srv.status === 'online' ? 'bg-lime' : srv.status === 'warning' ? 'bg-amber' : 'bg-red animate-pulse-red'
                  }`} />
                  <span className="font-mono text-xs text-white font-medium truncate">{srv.name}</span>
                </div>

                {/* Region */}
                <div className="col-span-1"><RegionBadge region={srv.region} /></div>

                {/* Role */}
                <div className="col-span-1">
                  <span className="font-mono text-[9px] text-soft">{srv.role}</span>
                </div>

                {/* Status */}
                <div className="col-span-1"><StatusBadge status={srv.status} /></div>

                {/* CPU */}
                <div className="col-span-1">
                  <p className={`font-mono text-xs font-bold ${srv.cpu > 85 ? 'text-red' : srv.cpu > 70 ? 'text-amber' : 'text-cyan'}`}>
                    {srv.cpu.toFixed(0)}%
                  </p>
                </div>

                {/* Memory */}
                <div className="col-span-1">
                  <p className={`font-mono text-xs font-bold ${srv.mem > 85 ? 'text-red' : srv.mem > 70 ? 'text-amber' : 'text-blue'}`}>
                    {srv.mem.toFixed(0)}%
                  </p>
                </div>

                {/* Disk */}
                <div className="col-span-1">
                  <p className={`font-mono text-xs font-bold ${srv.disk > 85 ? 'text-red' : srv.disk > 70 ? 'text-amber' : 'text-soft'}`}>
                    {srv.disk}%
                  </p>
                </div>

                {/* Latency */}
                <div className="col-span-1">
                  <p className={`font-mono text-xs ${srv.lat > 40 ? 'text-red' : srv.lat > 20 ? 'text-amber' : 'text-lime'}`}>
                    {srv.lat}ms
                  </p>
                </div>

                {/* Requests */}
                <div className="col-span-1">
                  <p className="font-mono text-xs text-soft">{srv.requests.toLocaleString()}</p>
                </div>

                {/* Expand */}
                <div className="col-span-1 text-right">
                  {expanded === srv.id
                    ? <ChevronDown size={12} className="text-cyan ml-auto" />
                    : <ChevronRight size={12} className="text-muted ml-auto" />
                  }
                </div>
              </div>

              {/* Expanded detail */}
              {expanded === srv.id && (
                <div className="bg-bg/60 border-t border-line px-4 py-4 grid grid-cols-3 gap-4 animate-fade-up">
                  <div>
                    <p className="font-mono text-[9px] text-muted tracking-widest mb-2 flex items-center gap-1.5">
                      <Cpu size={10} /> CPU USAGE
                    </p>
                    <UsageBar value={srv.cpu} />
                    <p className="font-mono text-[9px] text-soft mt-2">Core utilisation across {Math.ceil(srv.cpu / 25)} active cores</p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] text-muted tracking-widest mb-2 flex items-center gap-1.5">
                      <MemoryStick size={10} /> MEMORY USAGE
                    </p>
                    <UsageBar value={srv.mem} />
                    <p className="font-mono text-[9px] text-soft mt-2">{(srv.mem * 0.32).toFixed(1)}GB / 32GB used</p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] text-muted tracking-widest mb-2 flex items-center gap-1.5">
                      <HardDrive size={10} /> DISK USAGE
                    </p>
                    <UsageBar value={srv.disk} />
                    <p className="font-mono text-[9px] text-soft mt-2">{(srv.disk * 5).toFixed(0)}GB / 500GB used</p>
                  </div>
                  <div className="col-span-3 border-t border-line pt-3 flex items-center gap-6">
                    <div>
                      <p className="font-mono text-[9px] text-muted">UPTIME</p>
                      <p className="font-display font-bold text-lime text-sm">{srv.uptime}%</p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] text-muted">SERVER ID</p>
                      <p className="font-mono text-xs text-cyan">{srv.id}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] text-muted">REGION</p>
                      <p className="font-mono text-xs text-soft">{srv.region}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] text-muted">ROLE</p>
                      <p className="font-mono text-xs text-soft">{srv.role}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
