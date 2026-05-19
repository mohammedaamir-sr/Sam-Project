import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Filter, Trash2, Copy, Download, ArrowUpDown } from 'lucide-react'
import { useBilling, calcTotals, formatMoney, newInvoice } from '../context/BillingContext'
import { StatusBadge, EmptyState, ConfirmDialog } from '../components/UI'
import { generateInvoicePDF } from '../utils/pdfGenerator'

const STATUSES = ['all', 'draft', 'sent', 'paid', 'overdue', 'cancelled']

export default function Invoices() {
  const navigate = useNavigate()
  const { invoices, upsertInvoice, deleteInvoice, duplicateInvoice, settings } = useBilling()

  const [search, setSearch]     = useState('')
  const [status, setStatus]     = useState('all')
  const [sortBy, setSortBy]     = useState('date')
  const [sortDir, setSortDir]   = useState('desc')
  const [deleting, setDeleting] = useState(null)

  const handleNew = () => {
    const inv = {
      ...newInvoice(),
      from: {
        name: settings.companyName || '', email: settings.companyEmail || '',
        address: settings.companyAddress || '', phone: settings.companyPhone || '', gst: settings.companyGST || '',
      },
      currency: settings.defaultCurrency || '₹',
      taxRate: settings.defaultTax ?? 18,
      terms: settings.defaultTerms || '',
    }
    upsertInvoice(inv)
    navigate(`/invoices/${inv.id}`)
  }

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(col); setSortDir('desc') }
  }

  const filtered = invoices
    .filter(inv => {
      const q = search.toLowerCase()
      const matchSearch = !q || inv.invoiceNo.toLowerCase().includes(q) || inv.to.name.toLowerCase().includes(q) || inv.to.email.toLowerCase().includes(q)
      const matchStatus = status === 'all' || inv.status === status
      return matchSearch && matchStatus
    })
    .sort((a, b) => {
      let va, vb
      if (sortBy === 'date')   { va = new Date(a.issueDate); vb = new Date(b.issueDate) }
      if (sortBy === 'amount') { va = calcTotals(a).total;   vb = calcTotals(b).total }
      if (sortBy === 'client') { va = a.to.name || '';       vb = b.to.name || '' }
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })

  const SortBtn = ({ col, label }) => (
    <button onClick={() => handleSort(col)} className="flex items-center gap-1 hover:text-volt-300 transition group">
      {label}
      <ArrowUpDown size={10} className={`${sortBy === col ? 'text-volt-400' : 'text-slate-700 group-hover:text-slate-500'}`} />
    </button>
  )

  return (
    <div className="p-6 max-w-6xl mx-auto animate-in">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs text-volt-400 font-semibold uppercase tracking-widest mb-1">Billing</p>
          <h1 className="font-display font-bold text-white text-3xl">Invoices</h1>
          <p className="text-slate-500 text-sm mt-1">{invoices.length} total · {invoices.filter(i=>i.status==='paid').length} paid</p>
        </div>
        <button onClick={handleNew} className="btn-volt">
          <Plus size={16} strokeWidth={2.5} /> New Invoice
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3.5 top-3 text-slate-600" />
          <input className="input pl-9" placeholder="Search invoices or clients…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1 bg-ink-card border border-ink-border rounded-xl p-1">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${status === s ? 'bg-volt-300 text-ink font-semibold' : 'text-slate-500 hover:text-white hover:bg-ink-muted'}`}
            >
              {s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search size={28} />}
          title={invoices.length === 0 ? 'No invoices yet' : 'No results found'}
          subtitle={invoices.length === 0 ? 'Create your first invoice to get started.' : 'Try adjusting your search or filter.'}
          action={invoices.length === 0 ? <button onClick={handleNew} className="btn-volt mx-auto"><Plus size={15} />Create Invoice</button> : null}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-ink-border bg-ink-soft">
                <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3">Invoice</th>
                <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3"><SortBtn col="client" label="Client" /></th>
                <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3"><SortBtn col="date" label="Date" /></th>
                <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3">Due</th>
                <th className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-slate-600 uppercase tracking-wider px-5 py-3"><SortBtn col="amount" label="Amount" /></th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-border">
              {filtered.map((inv, i) => {
                const totals = calcTotals(inv)
                return (
                  <tr
                    key={inv.id}
                    className="hover:bg-ink-soft/40 cursor-pointer transition group animate-in"
                    style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both' }}
                    onClick={() => navigate(`/invoices/${inv.id}`)}
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-sm font-semibold text-volt-400">{inv.invoiceNo}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-white">{inv.to.name || '—'}</p>
                      <p className="text-xs text-slate-600">{inv.to.email || ''}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{inv.issueDate || '—'}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{inv.dueDate || '—'}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={inv.status} /></td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-white">{formatMoney(totals.total, inv.currency)}</td>
                    <td className="px-5 py-3.5" onClick={e => e.stopPropagation()}>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition justify-end">
                        <button
                          onClick={() => { const id = duplicateInvoice(inv.id); if (id) navigate(`/invoices/${id}`) }}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-volt-400 hover:bg-volt-900/30 transition"
                          title="Duplicate"
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          onClick={async () => { await generateInvoicePDF(inv, settings) }}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-blue-400 hover:bg-blue-900/30 transition"
                          title="Download PDF"
                        >
                          <Download size={13} />
                        </button>
                        <button
                          onClick={() => setDeleting(inv)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-rose hover:bg-rose/10 transition"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete Invoice"
          message={`Delete ${deleting.invoiceNo}? This cannot be undone.`}
          danger
          onConfirm={() => { deleteInvoice(deleting.id); setDeleting(null) }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  )
}
