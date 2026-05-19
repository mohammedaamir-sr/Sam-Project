import { useNavigate } from 'react-router-dom'
import { Plus, TrendingUp, FileText, Clock, CheckCircle, ArrowRight } from 'lucide-react'
import { useBilling, calcTotals, formatMoney, newInvoice } from '../context/BillingContext'
import { StatCard, StatusBadge } from '../components/UI'

export default function Dashboard() {
  const { invoices, upsertInvoice, setActiveInvoiceId, settings } = useBilling()
  const navigate = useNavigate()
  const cur = settings.defaultCurrency || '₹'

  const totalRevenue   = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + calcTotals(i).total, 0)
  const totalPending   = invoices.filter(i => i.status === 'sent').reduce((s, i) => s + calcTotals(i).total, 0)
  const totalOverdue   = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + calcTotals(i).total, 0)
  const draftCount     = invoices.filter(i => i.status === 'draft').length
  const recent         = [...invoices].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6)

  const handleNew = () => {
    const inv = {
      ...newInvoice(),
      from: {
        name:    settings.companyName    || '',
        email:   settings.companyEmail   || '',
        address: settings.companyAddress || '',
        phone:   settings.companyPhone   || '',
        gst:     settings.companyGST     || '',
      },
      currency: settings.defaultCurrency || '₹',
      taxRate:  settings.defaultTax      ?? 18,
      terms:    settings.defaultTerms    || '',
    }
    upsertInvoice(inv)
    setActiveInvoiceId(inv.id)
    navigate(`/invoices/${inv.id}`)
  }

  return (
    <div className="animate-in p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-xs text-volt-400 font-semibold uppercase tracking-widest mb-1">Overview</p>
          <h1 className="font-display font-bold text-white text-3xl">Dashboard</h1>
        </div>
        <button onClick={handleNew} className="btn-volt">
          <Plus size={16} strokeWidth={2.5} />
          New Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Revenue Collected"  value={formatMoney(totalRevenue, cur)}  color="volt"  delay={0}   sub={`${invoices.filter(i=>i.status==='paid').length} paid invoices`} />
        <StatCard label="Awaiting Payment"   value={formatMoney(totalPending, cur)}  color="blue"  delay={80}  sub={`${invoices.filter(i=>i.status==='sent').length} sent invoices`} />
        <StatCard label="Overdue Amount"     value={formatMoney(totalOverdue, cur)}  color="rose"  delay={160} sub={`${invoices.filter(i=>i.status==='overdue').length} overdue`} />
        <StatCard label="Draft Invoices"     value={draftCount}                      color="slate" delay={240} sub="Not yet sent" />
      </div>

      {/* Recent invoices */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-border">
          <h2 className="font-display font-semibold text-white">Recent Invoices</h2>
          <button onClick={() => navigate('/invoices')} className="text-xs text-volt-400 hover:text-volt-300 flex items-center gap-1 transition">
            View all <ArrowRight size={12} />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="py-16 text-center text-slate-600">
            <FileText size={32} className="mx-auto mb-3 text-ink-muted" />
            <p className="text-sm">No invoices yet. Create your first one!</p>
            <button onClick={handleNew} className="btn-volt mt-4 mx-auto">
              <Plus size={15} /> Create Invoice
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-border">
                {['Invoice', 'Client', 'Date', 'Amount', 'Status', ''].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-border">
              {recent.map((inv, i) => {
                const totals = calcTotals(inv)
                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-ink-soft/50 cursor-pointer transition animate-in group"
                    style={{ animationDelay: `${i * 50}ms`, animationFillMode: 'both' }}
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                  >
                    <td className="px-6 py-3.5">
                      <p className="text-sm font-semibold text-volt-400 font-mono">{inv.invoiceNo}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      <p className="text-sm text-white font-medium">{inv.to.name || '—'}</p>
                      <p className="text-xs text-slate-600">{inv.to.email || ''}</p>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">{inv.issueDate}</td>
                    <td className="px-6 py-3.5 text-sm font-bold text-white">{formatMoney(totals.total, inv.currency)}</td>
                    <td className="px-6 py-3.5"><StatusBadge status={inv.status} /></td>
                    <td className="px-6 py-3.5">
                      <ArrowRight size={14} className="text-slate-700 group-hover:text-volt-400 transition" />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
