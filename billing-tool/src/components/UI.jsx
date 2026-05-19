// ── StatusBadge ──────────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    draft:     'bg-slate-800 text-slate-400 border-slate-700',
    sent:      'bg-sapphire/20 text-blue-300 border-blue-800',
    paid:      'bg-volt-900/50 text-volt-300 border-volt-800',
    overdue:   'bg-rose/20 text-red-300 border-red-800',
    cancelled: 'bg-slate-800 text-slate-500 border-slate-700',
  }
  return (
    <span className={`tag border ${map[status] || map.draft}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, wide }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className={`card animate-pop w-full ${wide ? 'max-w-2xl' : 'max-w-md'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-border sticky top-0 bg-ink-card z-10">
          <h2 className="font-display font-bold text-white text-lg">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition p-1 rounded-lg hover:bg-ink-muted">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

// ── ConfirmDialog ──────────────────────────────────────────────────────────
export function ConfirmDialog({ title, message, onConfirm, onCancel, danger }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="card animate-pop w-full max-w-sm p-6">
        <h3 className="font-display font-bold text-white text-lg mb-2">{title}</h3>
        <p className="text-slate-400 text-sm mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-ghost">Cancel</button>
          <button
            onClick={onConfirm}
            className={danger ? 'btn-danger' : 'btn-volt'}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Input ─────────────────────────────────────────────────────────────────
export function FormField({ label, error, children }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {error && <p className="text-xs text-rose mt-1">{error}</p>}
    </div>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────
export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center animate-in">
      <div className="w-16 h-16 rounded-2xl bg-ink-card border border-ink-border flex items-center justify-center mb-5 text-slate-600">
        {icon}
      </div>
      <h3 className="font-display font-bold text-white text-xl mb-2">{title}</h3>
      <p className="text-slate-500 text-sm mb-6 max-w-xs">{subtitle}</p>
      {action}
    </div>
  )
}

// ── Stat card ─────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color = 'volt', delay = 0 }) {
  const colors = {
    volt:      'text-volt-300',
    blue:      'text-blue-400',
    rose:      'text-red-400',
    amber:     'text-amber-400',
    slate:     'text-slate-400',
  }
  return (
    <div
      className="card p-5 animate-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-2">{label}</p>
      <p className={`text-2xl font-display font-bold ${colors[color] || colors.volt}`}>{value}</p>
      {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
    </div>
  )
}
