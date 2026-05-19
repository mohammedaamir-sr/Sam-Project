import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Plus, Trash2, Download, Send, ChevronLeft,
  Save, Copy, Eye, MoreVertical
} from 'lucide-react'
import {
  useBilling, CATEGORIES, TAX_RATES,
  newLineItem, calcTotals, formatMoney
} from '../context/BillingContext'
import { StatusBadge, ConfirmDialog } from '../components/UI'
import { generateInvoicePDF } from '../utils/pdfGenerator'

// ── Section wrapper ────────────────────────────────────────────────────────
function Section({ title, children }) {
  return (
    <div className="card p-6 space-y-4">
      {title && (
        <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
          <span className="w-1 h-4 bg-volt-400 rounded-full inline-block" />
          {title}
        </h3>
      )}
      {children}
    </div>
  )
}

// ── Party form (from / to) ─────────────────────────────────────────────────
function PartyForm({ title, value, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  return (
    <Section title={title}>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Company / Name</label>
          <input className="input" value={value.name} onChange={e => set('name', e.target.value)} placeholder="Acme Corp" />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={value.email} onChange={e => set('email', e.target.value)} placeholder="hello@acme.com" />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={value.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
        </div>
        <div>
          <label className="label">GSTIN</label>
          <input className="input font-mono" value={value.gst} onChange={e => set('gst', e.target.value)} placeholder="27AABCU9603R1ZX" />
        </div>
        <div className="col-span-2">
          <label className="label">Address</label>
          <textarea className="input resize-none" rows={2} value={value.address} onChange={e => set('address', e.target.value)} placeholder="123 Business Park, Mumbai, MH 400001" />
        </div>
      </div>
    </Section>
  )
}

// ── Line item row ─────────────────────────────────────────────────────────
function LineItem({ item, onUpdate, onDelete, currency, canDelete }) {
  const set = (k, v) => onUpdate({ ...item, [k]: v })
  const amount = Number(item.qty) * Number(item.rate)
  return (
    <tr className="group border-b border-ink-border hover:bg-ink-soft/30 transition">
      <td className="px-3 py-2.5">
        <input
          className="input-ghost w-full"
          value={item.description}
          onChange={e => set('description', e.target.value)}
          placeholder="Describe the item…"
        />
      </td>
      <td className="px-3 py-2.5 w-36">
        <select
          className="input text-xs py-2"
          value={item.category}
          onChange={e => set('category', e.target.value)}
        >
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </td>
      <td className="px-3 py-2.5 w-20">
        <input
          className="input text-center py-2"
          type="number" min="0.01" step="0.01"
          value={item.qty}
          onChange={e => set('qty', e.target.value)}
        />
      </td>
      <td className="px-3 py-2.5 w-28">
        <input
          className="input text-right py-2 font-mono"
          type="number" min="0" step="0.01"
          value={item.rate}
          onChange={e => set('rate', e.target.value)}
          placeholder="0.00"
        />
      </td>
      <td className="px-3 py-2.5 w-32 text-right font-mono font-semibold text-white text-sm">
        {formatMoney(amount, currency)}
      </td>
      <td className="px-3 py-2.5 w-10 text-right">
        {canDelete && (
          <button
            onClick={onDelete}
            className="text-slate-700 hover:text-rose transition opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose/10"
          >
            <Trash2 size={14} />
          </button>
        )}
      </td>
    </tr>
  )
}

// ── Main editor ───────────────────────────────────────────────────────────
export default function InvoiceEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getInvoice, upsertInvoice, deleteInvoice, duplicateInvoice, settings } = useBilling()

  const [invoice, setInvoice] = useState(null)
  const [saving, setSaving] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const inv = getInvoice(id)
    if (inv) {
      setInvoice(inv)
    } else {
      navigate('/invoices')
    }
  }, [id])

  const set = useCallback((key, value) => {
    setInvoice(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }, [])

  const setNested = useCallback((parent, key, value) => {
    setInvoice(prev => ({ ...prev, [parent]: { ...prev[parent], [key]: value } }))
    setSaved(false)
  }, [])

  const updateItem = useCallback((itemId, updated) => {
    setInvoice(prev => ({ ...prev, items: prev.items.map(i => i.id === itemId ? updated : i) }))
    setSaved(false)
  }, [])

  const addItem = () => {
    setInvoice(prev => ({ ...prev, items: [...prev.items, newLineItem()] }))
    setSaved(false)
  }

  const removeItem = (itemId) => {
    setInvoice(prev => ({ ...prev, items: prev.items.filter(i => i.id !== itemId) }))
    setSaved(false)
  }

  const save = useCallback(() => {
    if (!invoice) return
    setSaving(true)
    upsertInvoice(invoice)
    setSaved(true)
    setTimeout(() => setSaving(false), 400)
  }, [invoice, upsertInvoice])

  // Auto-save on change
  useEffect(() => {
    if (!invoice || saved) return
    const t = setTimeout(() => { upsertInvoice(invoice); setSaved(true) }, 1200)
    return () => clearTimeout(t)
  }, [invoice, saved])

  const handlePDF = async () => {
    save()
    setPdfLoading(true)
    try { await generateInvoicePDF(invoice, settings) }
    catch (e) { console.error(e) }
    finally { setPdfLoading(false) }
  }

  const handleDuplicate = () => {
    const newId = duplicateInvoice(invoice.id)
    if (newId) navigate(`/invoices/${newId}`)
  }

  const handleDelete = () => {
    deleteInvoice(invoice.id)
    navigate('/invoices')
  }

  if (!invoice) return (
    <div className="flex items-center justify-center h-64 text-slate-600">Loading…</div>
  )

  const totals = calcTotals(invoice)
  const cur = invoice.currency || '₹'

  return (
    <div className="min-h-screen animate-in">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-ink/95 backdrop-blur border-b border-ink-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/invoices')} className="text-slate-500 hover:text-white transition flex items-center gap-1.5 text-sm">
            <ChevronLeft size={16} /> Invoices
          </button>
          <span className="text-ink-muted">·</span>
          <span className="font-mono text-volt-400 text-sm font-semibold">{invoice.invoiceNo}</span>
          <StatusBadge status={invoice.status} />
          {!saved && <span className="text-xs text-slate-600 animate-pulse">Unsaved changes</span>}
        </div>
        <div className="flex items-center gap-2">
          <select
            value={invoice.status}
            onChange={e => set('status', e.target.value)}
            className="input py-1.5 text-xs w-32"
          >
            {['draft','sent','paid','overdue','cancelled'].map(s => (
              <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
            ))}
          </select>
          <button onClick={save} disabled={saving} className="btn-ghost py-1.5 text-xs">
            <Save size={14} />{saving ? 'Saving…' : 'Save'}
          </button>
          <button onClick={handleDuplicate} className="btn-ghost py-1.5 text-xs">
            <Copy size={14} /> Duplicate
          </button>
          <button
            onClick={handlePDF}
            disabled={pdfLoading}
            className="btn-volt py-2 text-xs"
          >
            <Download size={14} />
            {pdfLoading ? 'Generating…' : 'Download PDF'}
          </button>
          <button onClick={() => setShowDelete(true)} className="text-slate-600 hover:text-rose transition p-2 rounded-xl hover:bg-rose/10">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-6 space-y-4">
        {/* Meta row */}
        <Section title="Invoice Details">
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="label">Invoice No.</label>
              <input className="input font-mono" value={invoice.invoiceNo} onChange={e => set('invoiceNo', e.target.value)} />
            </div>
            <div>
              <label className="label">Issue Date</label>
              <input className="input" type="date" value={invoice.issueDate} onChange={e => set('issueDate', e.target.value)} />
            </div>
            <div>
              <label className="label">Due Date</label>
              <input className="input" type="date" value={invoice.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
            <div>
              <label className="label">Currency</label>
              <select className="input" value={invoice.currency} onChange={e => set('currency', e.target.value)}>
                {['₹','$','€','£','¥','AED'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </Section>

        {/* From / To */}
        <div className="grid grid-cols-2 gap-4">
          <PartyForm title="From (Your Details)" value={invoice.from} onChange={v => set('from', v)} />
          <PartyForm title="Bill To (Client)" value={invoice.to} onChange={v => set('to', v)} />
        </div>

        {/* Line items */}
        <Section title="Line Items">
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-ink-border">
                  {['Description', 'Category', 'Qty', 'Rate', 'Amount', ''].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-600 uppercase tracking-wider px-3 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoice.items.map(item => (
                  <LineItem
                    key={item.id}
                    item={item}
                    currency={cur}
                    canDelete={invoice.items.length > 1}
                    onUpdate={updated => updateItem(item.id, updated)}
                    onDelete={() => removeItem(item.id)}
                  />
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={addItem} className="btn-ghost text-xs mt-2">
            <Plus size={14} /> Add Line Item
          </button>
        </Section>

        {/* Bottom grid: notes + totals */}
        <div className="grid grid-cols-5 gap-4">
          {/* Notes / Terms */}
          <div className="col-span-2 space-y-4">
            <Section title="Notes">
              <textarea
                className="input resize-none"
                rows={4}
                value={invoice.notes}
                onChange={e => set('notes', e.target.value)}
                placeholder="Add a personal note or special instructions…"
              />
            </Section>
            <Section title="Terms & Conditions">
              <textarea
                className="input resize-none"
                rows={3}
                value={invoice.terms}
                onChange={e => set('terms', e.target.value)}
                placeholder="Payment terms, late fees, etc…"
              />
            </Section>
          </div>

          {/* Totals */}
          <div className="col-span-3">
            <Section title="Summary">
              {/* Tax & discount */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div>
                  <label className="label">Tax Rate</label>
                  <select className="input" value={invoice.taxRate} onChange={e => set('taxRate', +e.target.value)}>
                    {TAX_RATES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Discount</label>
                  <input className="input font-mono" type="number" min="0" value={invoice.discount} onChange={e => set('discount', e.target.value)} />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={invoice.discountType} onChange={e => set('discountType', e.target.value)}>
                    <option value="percent">Percent (%)</option>
                    <option value="flat">Flat Amount</option>
                  </select>
                </div>
                <div>
                  <label className="label">Shipping</label>
                  <input className="input font-mono" type="number" min="0" value={invoice.shipping} onChange={e => set('shipping', e.target.value)} placeholder="0" />
                </div>
              </div>

              {/* Totals breakdown */}
              <div className="space-y-2 border-t border-ink-border pt-4">
                {[
                  ['Subtotal',                   formatMoney(totals.subtotal, cur),    false],
                  invoice.discount > 0
                    ? [`Discount`,               `- ${formatMoney(totals.discountAmt, cur)}`, false]
                    : null,
                  [`Tax (${invoice.taxRate}%)`,  formatMoney(totals.taxAmt, cur),      false],
                  totals.shipping > 0
                    ? ['Shipping',               formatMoney(totals.shipping, cur),    false]
                    : null,
                ].filter(Boolean).map(([label, value]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-slate-300 font-mono">{value}</span>
                  </div>
                ))}
              </div>

              {/* Grand total */}
              <div className="mt-4 bg-volt-300/10 border border-volt-800/50 rounded-xl p-4 flex items-center justify-between">
                <span className="font-display font-bold text-white">Total Due</span>
                <span className="font-display font-bold text-volt-300 text-2xl font-mono">{formatMoney(totals.total, cur)}</span>
              </div>

              {/* Category breakdown */}
              <div className="mt-4 space-y-2">
                <p className="text-xs text-slate-600 uppercase tracking-widest font-semibold">By Category</p>
                {CATEGORIES
                  .filter(cat => invoice.items.some(i => i.category === cat))
                  .map(cat => {
                    const catTotal = invoice.items
                      .filter(i => i.category === cat)
                      .reduce((s, i) => s + Number(i.qty) * Number(i.rate), 0)
                    const pct = totals.subtotal > 0 ? (catTotal / totals.subtotal) * 100 : 0
                    return (
                      <div key={cat}>
                        <div className="flex justify-between text-xs text-slate-500 mb-1">
                          <span>{cat}</span>
                          <span className="font-mono">{formatMoney(catTotal, cur)}</span>
                        </div>
                        <div className="h-1 bg-ink-muted rounded-full">
                          <div
                            className="h-full bg-volt-500 rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>
            </Section>
          </div>
        </div>
      </div>

      {showDelete && (
        <ConfirmDialog
          title="Delete Invoice"
          message={`Are you sure you want to delete ${invoice.invoiceNo}? This cannot be undone.`}
          danger
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
        />
      )}
    </div>
  )
}
