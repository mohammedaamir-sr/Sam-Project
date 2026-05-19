import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mail, Phone, FileText } from 'lucide-react'
import { useBilling, calcTotals, formatMoney } from '../context/BillingContext'
import { EmptyState } from '../components/UI'

export default function Clients() {
  const { invoices } = useBilling()
  const navigate = useNavigate()

  // Build client map from invoice data
  const clients = useMemo(() => {
    const map = {}
    invoices.forEach(inv => {
      const key = inv.to.email || inv.to.name
      if (!key) return
      if (!map[key]) {
        map[key] = { ...inv.to, invoices: [], totalBilled: 0, totalPaid: 0 }
      }
      const total = calcTotals(inv).total
      map[key].invoices.push(inv)
      map[key].totalBilled += total
      if (inv.status === 'paid') map[key].totalPaid += total
    })
    return Object.values(map).sort((a, b) => b.totalBilled - a.totalBilled)
  }, [invoices])

  const cur = invoices[0]?.currency || '₹'

  return (
    <div className="p-6 max-w-6xl mx-auto animate-in">
      <div className="mb-6">
        <p className="text-xs text-volt-400 font-semibold uppercase tracking-widest mb-1">CRM</p>
        <h1 className="font-display font-bold text-white text-3xl">Clients</h1>
        <p className="text-slate-500 text-sm mt-1">{clients.length} clients derived from your invoices</p>
      </div>

      {clients.length === 0 ? (
        <EmptyState
          icon={<Mail size={28} />}
          title="No clients yet"
          subtitle="Clients appear automatically when you create invoices with client details filled in."
          action={<button onClick={() => navigate('/invoices')} className="btn-volt mx-auto"><FileText size={15} />Go to Invoices</button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((client, i) => (
            <div
              key={client.email || client.name}
              className="card p-5 hover:border-volt-800/60 transition cursor-pointer group animate-in"
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
              onClick={() => navigate('/invoices')}
            >
              {/* Avatar */}
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-volt-900/40 border border-volt-800/50 flex items-center justify-center text-sm font-bold text-volt-300 flex-shrink-0">
                  {(client.name || '?').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate">{client.name || '—'}</p>
                  {client.gst && <p className="text-xs text-slate-600 font-mono">{client.gst}</p>}
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-1.5 mb-4">
                {client.email && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={11} className="text-slate-600" />{client.email}
                  </div>
                )}
                {client.phone && (
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone size={11} className="text-slate-600" />{client.phone}
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-ink-border">
                <div className="text-center">
                  <p className="text-xs text-slate-600 mb-0.5">Invoices</p>
                  <p className="text-sm font-bold text-white">{client.invoices.length}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-600 mb-0.5">Billed</p>
                  <p className="text-sm font-bold text-volt-400 font-mono">{formatMoney(client.totalBilled, cur)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-600 mb-0.5">Paid</p>
                  <p className="text-sm font-bold text-green-400 font-mono">{formatMoney(client.totalPaid, cur)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
