import { X } from 'lucide-react';

export function Avatar({ initials, size = 'md', color = 'teal' }) {
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base' };
  const colors = {
    teal: 'bg-brand-900 text-brand-300 border-brand-700',
    blue: 'bg-blue-900/50 text-blue-300 border-blue-700',
    purple: 'bg-purple-900/50 text-purple-300 border-purple-700',
    amber: 'bg-amber-900/50 text-amber-300 border-amber-700',
  };
  const col = colors[color] || colors.teal;
  return (
    <div className={`${sizes[size]} ${col} rounded-full border flex items-center justify-center font-semibold flex-shrink-0`}>
      {initials}
    </div>
  );
}

export function StatusBadge({ status }) {
  const map = {
    customer:  'bg-brand-900/60 text-brand-300 border border-brand-800',
    lead:      'bg-blue-900/60 text-blue-300 border border-blue-800',
    prospect:  'bg-amber-900/60 text-amber-300 border border-amber-800',
    churned:   'bg-red-900/60 text-red-300 border border-red-800',
    'Closed Won':  'bg-brand-900/60 text-brand-300 border border-brand-800',
    'Closed Lost': 'bg-red-900/60 text-red-300 border border-red-800',
    'Proposal':    'bg-blue-900/60 text-blue-300 border border-blue-800',
    'Negotiation': 'bg-amber-900/60 text-amber-300 border border-amber-800',
    'Discovery':   'bg-purple-900/60 text-purple-300 border border-purple-800',
    high:   'bg-red-900/60 text-red-300 border border-red-800',
    medium: 'bg-amber-900/60 text-amber-300 border border-amber-800',
    low:    'bg-slate-800 text-slate-400 border border-slate-700',
  };
  return <span className={`badge ${map[status] || 'bg-slate-800 text-slate-300'}`}>{status}</span>;
}

export function StatCard({ label, value, sub, icon: Icon, trend, color = 'brand', delay = 0 }) {
  const colors = {
    brand:  { icon: 'bg-brand-900/60 text-brand-400',  trend: 'text-brand-400' },
    blue:   { icon: 'bg-blue-900/60 text-blue-400',   trend: 'text-blue-400' },
    amber:  { icon: 'bg-amber-900/60 text-amber-400', trend: 'text-amber-400' },
    red:    { icon: 'bg-red-900/60 text-red-400',     trend: 'text-red-400' },
  };
  const c = colors[color] || colors.brand;
  return (
    <div className={`card p-5 animate-slide-up`} style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.icon}`}>
          <Icon size={20} />
        </div>
        {trend && <span className={`text-xs font-semibold ${c.trend} bg-brand-900/40 px-2 py-0.5 rounded-full`}>{trend}</span>}
      </div>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <h2 className="font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-center justify-between mb-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display text-white">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

export function formatCurrency(n) {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
}
