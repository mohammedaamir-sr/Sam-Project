import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Briefcase, CheckSquare, BarChart3, Settings, ChevronLeft, Zap, Bell, Search } from 'lucide-react';
import { useCRM } from '../context/CRMContext';

const nav = [
  { to: '/',         label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/contacts', label: 'Contacts',   icon: Users },
  { to: '/deals',    label: 'Pipeline',   icon: Briefcase },
  { to: '/tasks',    label: 'Tasks',      icon: CheckSquare },
  { to: '/reports',  label: 'Reports',    icon: BarChart3 },
  { to: '/team',     label: 'Team',       icon: Users },
  { to: '/settings', label: 'Settings',   icon: Settings },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen, tasks, profile } = useCRM();
  const initials = profile?.name
    ? profile.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';
  const pendingTasks = tasks.filter(t => !t.done).length;

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-surface-card border-r border-surface-border flex flex-col transition-all duration-300 z-40 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-surface-border">
        <div className="w-8 h-8 bg-brand-600 rounded-xl flex items-center justify-center flex-shrink-0">
          <Zap size={16} className="text-white" />
        </div>
        {sidebarOpen && (
          <div className="animate-fade-in">
            <p className="font-display text-white text-lg leading-none">NexusCRM</p>
            <p className="text-xs text-slate-500 mt-0.5">v2.4.1</p>
          </div>
        )}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="ml-auto text-slate-500 hover:text-white transition p-1 rounded-lg hover:bg-surface-hover">
          <ChevronLeft size={16} className={`transition-transform duration-300 ${!sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Search */}
      {sidebarOpen && (
        <div className="px-3 py-3 border-b border-surface-border">
          <div className="flex items-center gap-2 bg-surface-hover border border-surface-border rounded-xl px-3 py-2">
            <Search size={14} className="text-slate-500" />
            <span className="text-sm text-slate-500">Quick search…</span>
            <span className="ml-auto text-xs text-slate-600 font-mono bg-surface-DEFAULT px-1.5 py-0.5 rounded">⌘K</span>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <div className="relative flex-shrink-0">
              <Icon size={18} />
              {label === 'Tasks' && pendingTasks > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-brand-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">{pendingTasks}</span>
              )}
            </div>
            {sidebarOpen && <span className="animate-fade-in">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-3 py-3 border-t border-surface-border space-y-2">
        <div className={`flex items-center gap-3 p-2 rounded-xl hover:bg-surface-hover cursor-pointer transition ${!sidebarOpen ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-brand-700 border border-brand-600 flex items-center justify-center text-xs font-bold text-brand-300 flex-shrink-0">{initials}</div>
          {sidebarOpen && (
            <div className="animate-fade-in flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{profile?.name || 'Set your name →'}</p>
              <p className="text-xs text-slate-500">{profile?.role || 'Settings → Profile'}</p>
            </div>
          )}
          {sidebarOpen && <Bell size={14} className="text-slate-500 flex-shrink-0" />}
        </div>
        {sidebarOpen && (
          <div className="animate-fade-in px-2 py-2.5 bg-brand-900/30 border border-brand-800/40 rounded-xl">
            <p className="text-[9px] text-slate-600 uppercase tracking-widest font-semibold mb-0.5"> &copy; 2026 Nexus. All rights reserved. </p>
            <p className="text-[11px] font-bold text-brand-400 leading-tight tracking-wide">NEXUS Solutions</p>
            <p className="text-[9px] text-slate-500">Pvt Ltd</p>
          </div>
        )}
      </div>
    </aside>
  );
}
