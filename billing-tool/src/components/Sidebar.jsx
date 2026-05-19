import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Users, Settings, ChevronLeft,
  Zap, BarChart2, Archive
} from 'lucide-react'
import { useState } from 'react'

const nav = [
  { to: '/',          label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/invoices',  label: 'Invoices',   icon: FileText },
  { to: '/clients',   label: 'Clients',    icon: Users },
  { to: '/reports',   label: 'Reports',    icon: BarChart2 },
  { to: '/archive',   label: 'Archive',    icon: Archive },
  { to: '/settings',  label: 'Settings',   icon: Settings },
]

export default function Sidebar() {
  const [open, setOpen] = useState(true)

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-ink-card border-r border-ink-border flex flex-col transition-all duration-300 z-40 ${open ? 'w-60' : 'w-16'}`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-ink-border ${!open ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 bg-volt-300 rounded-xl flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-ink" strokeWidth={2.5} />
        </div>
        {open && (
          <div className="animate-in">
            <p className="font-display font-bold text-white text-base leading-none tracking-tight">BillForge</p>
            <p className="text-xs text-slate-600 mt-0.5">Invoice Platform</p>
          </div>
        )}
        {open && (
          <button
            onClick={() => setOpen(false)}
            className="ml-auto text-slate-600 hover:text-white transition p-1 rounded-lg hover:bg-ink-muted"
          >
            <ChevronLeft size={15} />
          </button>
        )}
      </div>

      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="mx-auto mt-3 text-slate-600 hover:text-white transition p-1.5 rounded-lg hover:bg-ink-muted"
        >
          <ChevronLeft size={15} className="rotate-180" />
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer
               ${isActive
                ? 'bg-volt-300/10 text-volt-300 border border-volt-800/50'
                : 'text-slate-500 hover:bg-ink-muted hover:text-slate-200'
              } ${!open ? 'justify-center' : ''}`
            }
            title={!open ? label : undefined}
          >
            <Icon size={17} className="flex-shrink-0" />
            {open && <span className="animate-in">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      {open && (
        <div className="px-3 py-4 border-t border-ink-border space-y-3">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <div className="w-7 h-7 rounded-full bg-volt-900 border border-volt-700 flex items-center justify-center text-xs font-bold text-volt-300 flex-shrink-0">
              BF
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">BillForge</p>
              <p className="text-xs text-slate-600">v1.0.0</p>
            </div>
          </div>
          <div className="px-2 py-2.5 bg-volt-900/20 border border-volt-800/40 rounded-xl">
            <p className="text-[9px] text-slate-600 uppercase tracking-widest font-semibold mb-0.5"> &copy; 2026 Nexus. All rights reserved.</p>
            <p className="text-[11px] font-bold text-volt-400 leading-tight tracking-wide">NEXUS Solutions</p>
            <p className="text-[9px] text-slate-500">Pvt Ltd</p>
          </div>
        </div>
      )}
    </aside>
  )
}
