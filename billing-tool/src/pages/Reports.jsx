import { useMemo } from 'react'
import { useBilling, calcTotals, formatMoney } from '../context/BillingContext'

function BarChart({ data, max, color = '#a3f520', currency = '₹' }) {
  return (
    <div className="flex items-end gap-1.5 h-32">
      {data.map(({ label, value }, i) => {
        const pct = max > 0 ? (value / max) * 100 : 0
        return (
          <div key={label} className="flex-1 flex flex-col items-center gap-1 group">
            <div className="w-full flex flex-col justify-end h-24">
              <div
                className="w-full rounded-t-lg transition-all duration-700 relative"
                style={{ height: `${Math.max(pct, 2)}%`, background: color, opacity: 0.85 + i * 0.02 }}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-ink-card border border-ink-border rounded px-1.5 py-0.5 text-xs text-white font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none z-10">
                  {formatMoney(value, currency)}
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-600 truncate w-full text-center">{label}</p>
          </div>
        )
      })}
    </div>
  )
}

function DonutChart({ slices }) {
  let cumulative = 0
  const total = slices.reduce((s, x) => s + x.value, 0)
  const r = 40
  const circ = 2 * Math.PI * r

  return (
    <div className="flex items-center gap-6">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1e1e2a" strokeWidth="12" />
        {slices.map((s, i) => {
          const pct = total > 0 ? s.value / total : 0
          const dashLen = pct * circ
          const offset = circ - cumulative * circ
          cumulative += pct
          return (
            <circle
              key={i}
              cx="50" cy="50" r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="12"
              strokeDasharray={`${dashLen} ${circ}`}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dasharray 0.6s ease' }}
            />
          )
        })}
        <text x="50" y="55" textAnchor="middle" fontSize="10" fill="#e8e8f0" fontWeight="bold">
          {total > 0 ? `${Math.round(slices.find(s => s.label === 'Paid')?.value / total * 100 || 0)}%` : '—'}
        </text>
      </svg>
      <div className="space-y-2">
        {slices.map(s => (
          <div key={s.label} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <span className="text-slate-400">{s.label}</span>
            <span className="text-white font-semibold ml-auto pl-4">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Reports() {
  const { invoices } = useBilling()
  const cur = invoices[0]?.currency || '₹'

  const stats = useMemo(() => {
    const paid      = invoices.filter(i => i.status === 'paid')
    const sent      = invoices.filter(i => i.status === 'sent')
    const overdue   = invoices.filter(i => i.status === 'overdue')
    const draft     = invoices.filter(i => i.status === 'draft')

    const totalRevenue = paid.reduce((s, i) => s + calcTotals(i).total, 0)
    const totalPending = sent.reduce((s, i) => s + calcTotals(i).total, 0)
    const totalOverdue = overdue.reduce((s, i) => s + calcTotals(i).total, 0)
    const avgInvoice   = invoices.length > 0
      ? invoices.reduce((s, i) => s + calcTotals(i).total, 0) / invoices.length
      : 0

    // Monthly breakdown (last 6 months)
    const now = new Date()
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      return {
        label: d.toLocaleString('default', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth(),
      }
    })
    const monthly = months.map(m => ({
      label: m.label,
      value: invoices
        .filter(inv => {
          if (!inv.issueDate) return false
          const d = new Date(inv.issueDate)
          return d.getFullYear() === m.year && d.getMonth() === m.month
        })
        .reduce((s, i) => s + calcTotals(i).total, 0),
    }))

    const maxMonth = Math.max(...monthly.map(m => m.value), 1)

    const donutSlices = [
      { label: 'Paid',      value: paid.length,    count: paid.length,    color: '#84d900' },
      { label: 'Sent',      value: sent.length,    count: sent.length,    color: '#4d79ff' },
      { label: 'Overdue',   value: overdue.length, count: overdue.length, color: '#ff4d6d' },
      { label: 'Draft',     value: draft.length,   count: draft.length,   color: '#475569' },
    ].filter(s => s.value > 0)

    return { totalRevenue, totalPending, totalOverdue, avgInvoice, monthly, maxMonth, donutSlices, paid, sent, overdue }
  }, [invoices])

  return (
    <div className="p-6 max-w-6xl mx-auto animate-in">
      <div className="mb-6">
        <p className="text-xs text-volt-400 font-semibold uppercase tracking-widest mb-1">Analytics</p>
        <h1 className="font-display font-bold text-white text-3xl">Reports</h1>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Revenue Collected', value: formatMoney(stats.totalRevenue, cur), color: 'text-volt-300' },
          { label: 'Pending Payments',  value: formatMoney(stats.totalPending, cur), color: 'text-blue-400' },
          { label: 'Overdue Amount',    value: formatMoney(stats.totalOverdue, cur), color: 'text-red-400' },
          { label: 'Avg Invoice Value', value: formatMoney(stats.avgInvoice, cur),   color: 'text-amber-400' },
        ].map((s, i) => (
          <div key={s.label} className="card p-5 animate-in" style={{ animationDelay: `${i*70}ms`, animationFillMode:'both' }}>
            <p className="text-xs text-slate-600 uppercase tracking-widest font-semibold mb-2">{s.label}</p>
            <p className={`text-xl font-display font-bold font-mono ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Revenue chart */}
        <div className="card p-5 col-span-2 animate-in" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          <h2 className="font-display font-semibold text-white mb-4">Monthly Revenue (last 6 months)</h2>
          <BarChart data={stats.monthly} max={stats.maxMonth} currency={cur} />
        </div>

        {/* Status breakdown */}
        <div className="card p-5 animate-in" style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
          <h2 className="font-display font-semibold text-white mb-4">Invoice Status</h2>
          {invoices.length === 0 ? (
            <p className="text-slate-600 text-sm">No data yet.</p>
          ) : (
            <DonutChart slices={stats.donutSlices} />
          )}
        </div>

        {/* Top clients */}
        <div className="card p-5 col-span-3 animate-in" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
          <h2 className="font-display font-semibold text-white mb-4">Top Clients by Revenue</h2>
          {invoices.length === 0 ? (
            <p className="text-slate-600 text-sm">No data yet.</p>
          ) : (() => {
            const clientMap = {}
            invoices.forEach(inv => {
              const key = inv.to.name || inv.to.email || 'Unknown'
              if (!clientMap[key]) clientMap[key] = { name: key, total: 0, count: 0 }
              clientMap[key].total += calcTotals(inv).total
              clientMap[key].count++
            })
            const topClients = Object.values(clientMap).sort((a, b) => b.total - a.total).slice(0, 5)
            const maxVal = topClients[0]?.total || 1
            return (
              <div className="space-y-3">
                {topClients.map((c, i) => (
                  <div key={c.name} className="flex items-center gap-4">
                    <span className="text-xs text-slate-600 w-4 text-right">{i + 1}</span>
                    <div className="w-28 flex-shrink-0">
                      <p className="text-sm text-white font-medium truncate">{c.name}</p>
                      <p className="text-xs text-slate-600">{c.count} invoice{c.count !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex-1 h-2 bg-ink-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-volt-500 rounded-full transition-all duration-700"
                        style={{ width: `${(c.total / maxVal) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono font-bold text-volt-400 w-24 text-right flex-shrink-0">
                      {formatMoney(c.total, cur)}
                    </span>
                  </div>
                ))}
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}
