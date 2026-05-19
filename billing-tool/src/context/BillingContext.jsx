import { createContext, useContext, useState, useCallback } from 'react'

const BillingContext = createContext()

export const CATEGORIES = [
  'Design',
  'Development',
  'Consulting',
  'Marketing',
  'Legal',
  'Support',
  'Hardware',
  'Software',
  'Training',
  'Other',
]

export const TAX_RATES = [
  { label: 'No Tax (0%)',  value: 0 },
  { label: 'GST 5%',      value: 5 },
  { label: 'GST 12%',     value: 12 },
  { label: 'GST 18%',     value: 18 },
  { label: 'GST 28%',     value: 28 },
  { label: 'VAT 10%',     value: 10 },
  { label: 'VAT 20%',     value: 20 },
]

const genId = () => Math.random().toString(36).slice(2, 9)

export const newLineItem = () => ({
  id: genId(),
  description: '',
  category: 'Development',
  qty: 1,
  rate: 0,
  unit: 'hrs',
})

export const newInvoice = () => ({
  id: genId(),
  invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
  issueDate: new Date().toISOString().split('T')[0],
  dueDate: '',
  status: 'draft',
  currency: '₹',
  from: { name: '', email: '', address: '', phone: '', gst: '' },
  to:   { name: '', email: '', address: '', phone: '', gst: '' },
  items: [newLineItem()],
  taxRate: 18,
  discount: 0,
  discountType: 'percent',
  shipping: 0,
  notes: '',
  terms: 'Payment due within 30 days of invoice date.',
  createdAt: new Date().toISOString(),
})

export function calcTotals(invoice) {
  const subtotal = invoice.items.reduce((s, i) => s + (Number(i.qty) * Number(i.rate)), 0)
  const discountAmt = invoice.discountType === 'percent'
    ? (subtotal * Number(invoice.discount)) / 100
    : Number(invoice.discount)
  const afterDiscount = subtotal - discountAmt
  const taxAmt = (afterDiscount * Number(invoice.taxRate)) / 100
  const shipping = Number(invoice.shipping) || 0
  const total = afterDiscount + taxAmt + shipping
  return { subtotal, discountAmt, taxAmt, shipping, total }
}

export function formatMoney(amount, currency = '₹') {
  if (isNaN(amount)) return `${currency}0.00`
  return `${currency}${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Load from localStorage
const loadInvoices = () => {
  try {
    const raw = localStorage.getItem('bf_invoices')
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

const saveInvoices = (invoices) => {
  try { localStorage.setItem('bf_invoices', JSON.stringify(invoices)) } catch {}
}

const loadSettings = () => {
  try {
    const raw = localStorage.getItem('bf_settings')
    return raw ? JSON.parse(raw) : {
      companyName: '',
      companyEmail: '',
      companyAddress: '',
      companyPhone: '',
      companyGST: '',
      logo: '',
      defaultCurrency: '₹',
      defaultTax: 18,
      defaultTerms: 'Payment due within 30 days of invoice date.',
    }
  } catch { return {} }
}

export function BillingProvider({ children }) {
  const [invoices, setInvoices] = useState(loadInvoices)
  const [settings, setSettings] = useState(loadSettings)
  const [activeInvoiceId, setActiveInvoiceId] = useState(null)

  const upsertInvoice = useCallback((inv) => {
    setInvoices(prev => {
      const exists = prev.find(i => i.id === inv.id)
      const updated = exists
        ? prev.map(i => i.id === inv.id ? inv : i)
        : [inv, ...prev]
      saveInvoices(updated)
      return updated
    })
  }, [])

  const deleteInvoice = useCallback((id) => {
    setInvoices(prev => {
      const updated = prev.filter(i => i.id !== id)
      saveInvoices(updated)
      return updated
    })
  }, [])

  const duplicateInvoice = useCallback((id) => {
    const src = invoices.find(i => i.id === id)
    if (!src) return
    const copy = {
      ...src,
      id: genId(),
      invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
      status: 'draft',
      createdAt: new Date().toISOString(),
    }
    setInvoices(prev => {
      const updated = [copy, ...prev]
      saveInvoices(updated)
      return updated
    })
    return copy.id
  }, [invoices])

  const updateSettings = useCallback((data) => {
    setSettings(prev => {
      const updated = { ...prev, ...data }
      localStorage.setItem('bf_settings', JSON.stringify(updated))
      return updated
    })
  }, [])

  const getInvoice = useCallback((id) => invoices.find(i => i.id === id), [invoices])

  return (
    <BillingContext.Provider value={{
      invoices, upsertInvoice, deleteInvoice, duplicateInvoice, getInvoice,
      settings, updateSettings,
      activeInvoiceId, setActiveInvoiceId,
    }}>
      {children}
    </BillingContext.Provider>
  )
}

export const useBilling = () => useContext(BillingContext)
