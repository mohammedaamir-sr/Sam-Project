import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Server, Activity, Bell, Network,
  Settings, AlertTriangle, BarChart3, ChevronRight, Radio
} from 'lucide-react'

const nav = [
  { to: '/',          label: 'OVERVIEW',   icon: LayoutDashboard },
  { to: '/servers',   label: 'SERVERS',    icon: Server },
  { to: '/services',  label: 'SERVICES',   icon: Activity },
  { to: '/network',   label: 'NETWORK',    icon: Network },
  { to: '/alerts',    label: 'ALERTS',     icon: Bell },
  { to: '/analytics', label: 'ANALYTICS',  icon: BarChart3 },
  { to: '/settings',  label: 'SETTINGS',   icon: Settings },
]

export default function Sidebar({ alertCount, clock }) {
  const timeStr = clock.toTimeString().slice(0, 8)
  const dateStr = clock.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-panel border-r border-line flex flex-col z-40">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 border-b border-line">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-6 h-6 relative">
            <div className="absolute inset-0 border-2 border-cyan rounded-sm animate-spin-slow opacity-60" />
            <div className="absolute inset-1 bg-cyan rounded-sm animate-pulse-cyan" />
          </div>
          <span className="font-display font-bold text-white text-lg tracking-widest glow-cyan">NEXUS</span>
        </div>
        <p className="text-[9px] font-mono text-muted tracking-[0.3em] uppercase ml-8">Monitor v3.1.0</p>
      </div>

      {/* Clock */}
      <div className="px-5 py-3 border-b border-line bg-bg/30">
        <p className="font-mono text-cyan text-xl font-semibold tracking-widest">{timeStr}</p>
        <p className="font-mono text-muted text-[10px] tracking-widest mt-0.5">{dateStr}</p>
      </div>

      {/* System pulse */}
      <div className="px-5 py-3 border-b border-line">
        <div className="flex items-center gap-2">
          <span className="status-dot bg-lime animate-pulse-lime" />
          <span className="font-mono text-[10px] text-lime tracking-widest">SYSTEMS NOMINAL</span>
        </div>
        <div className="flex items-center gap-1 mt-1.5">
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} className="flex-1 h-3 bg-line rounded-sm overflow-hidden">
              <div
                className="w-full bg-cyan/60 rounded-sm transition-all duration-300"
                style={{ height: `${Math.random() > 0.3 ? Math.random() * 100 : 20}%` }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-sm font-display text-xs tracking-[0.12em] transition-all duration-150 group relative
              ${isActive
                ? 'bg-cyan/10 text-cyan border-l-2 border-cyan glow-cyan'
                : 'text-muted hover:text-text hover:bg-white/5 border-l-2 border-transparent'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={14} className={isActive ? 'text-cyan' : ''} />
                <span>{label}</span>
                {label === 'ALERTS' && alertCount > 0 && (
                  <span className="ml-auto bg-red text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm animate-pulse-red">
                    {alertCount}
                  </span>
                )}
                {isActive && <ChevronRight size={10} className="ml-auto text-cyan" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-5 py-4 border-t border-line space-y-3">
        <div className="flex items-center gap-2">
          <Radio size={12} className="text-lime animate-pulse-lime" />
          <span className="font-mono text-[9px] text-soft tracking-widest">LIVE FEED ACTIVE</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex-1 h-0.5 bg-line rounded">
            <div className="h-full bg-cyan/50 rounded animate-pulse-cyan" style={{ width: '72%' }} />
          </div>
          <span className="font-mono text-[9px] text-muted">1s</span>
        </div>
        {/* Branding */}
        <div className="border-t border-line pt-3">
          <p className="font-mono text-[8px] text-muted tracking-[0.2em] uppercase mb-1">&copy; 2026 NEXUS Solutions. All rights reserved.</p>
          <p className="font-display text-[11px] font-bold text-cyan tracking-widest glow-cyan">NEXUS Solutions</p>
          <p className="font-mono text-[9px] text-muted tracking-widest">Pvt Ltd</p>
        </div>
      </div>
    </aside>
  )
}
