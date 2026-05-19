import { useNavigate } from 'react-router-dom'
import { Archive } from 'lucide-react'
import { useBilling, calcTotals, formatMoney } from '../context/BillingContext'
import { StatusBadge, EmptyState } from '../components/UI'

export default function ArchivePage() {
  const { invoices } = useBilling()
  const navigate = useNavigate()
  const archived = invoices.filter(i => i.status === 'cancelled')

  return (
    <div className="p-6 max-w-6xl mx-auto animate-in">
      <div className="mb-6">
        <p className="text-xs text-volt-400 font-semibold uppercase tracking-widest mb-1">Archive</p>
        <h1 className="font-display font-bold text-white text-3xl">Cancelled Invoices</h1>
        <p className="text-slate-500 text-sm mt-1">{archived.length} archived invoices</p>
      </div>

      {archived.length === 0 ? (
        <EmptyState
          icon={<Archive size={28} />}
          title="Nothing archived"
          subtitle="Invoices marked as 'Cancelled' will appear here."
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-border bg-ink-soft">
                {['Invoice', 'Client', 'Date', 'Amount', 'Status'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-border">
              {archived.map((inv, i) => {
                const totals = calcTotals(inv)
                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-ink-soft/40 cursor-pointer transition opacity-60 hover:opacity-100 animate-in"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both' }}
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                  >
                    <td className="px-5 py-3.5 font-mono text-sm text-slate-500">{inv.invoiceNo}</td>
                    <td className="px-5 py-3.5 text-sm text-slate-400">{inv.to.name || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{inv.issueDate}</td>
                    <td className="px-5 py-3.5 text-sm font-mono text-slate-500">{formatMoney(totals.total, inv.currency)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={inv.status} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
