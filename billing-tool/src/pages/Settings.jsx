import { useState } from 'react'
import { Save, CheckCircle } from 'lucide-react'
import { useBilling, TAX_RATES } from '../context/BillingContext'

function Field({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

function Section({ title, subtitle, children }) {
  return (
    <div className="card p-6 space-y-4">
      <div className="border-b border-ink-border pb-3">
        <h2 className="font-display font-bold text-white text-lg">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const { settings, updateSettings } = useBilling()
  const [form, setForm] = useState({ ...settings })
  const [saved, setSaved] = useState(false)

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setSaved(false) }

  const save = () => {
    updateSettings(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto animate-in">
      <div className="flex items-end justify-between mb-6">
        <div>
          <p className="text-xs text-volt-400 font-semibold uppercase tracking-widest mb-1">Configuration</p>
          <h1 className="font-display font-bold text-white text-3xl">Settings</h1>
        </div>
        <button onClick={save} className={saved ? 'btn-ghost text-volt-400 border-volt-800' : 'btn-volt'}>
          {saved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>

      <div className="space-y-4">
        {/* Company */}
        <Section title="Company Information" subtitle="This info appears on all your invoices">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Company Name">
              <input className="input" value={form.companyName} onChange={e => set('companyName', e.target.value)} placeholder="Acme Pvt Ltd" />
            </Field>
            <Field label="Email">
              <input className="input" type="email" value={form.companyEmail} onChange={e => set('companyEmail', e.target.value)} placeholder="billing@acme.com" />
            </Field>
            <Field label="Phone">
              <input className="input" value={form.companyPhone} onChange={e => set('companyPhone', e.target.value)} placeholder="+91 98765 43210" />
            </Field>
            <Field label="GSTIN">
              <input className="input font-mono" value={form.companyGST} onChange={e => set('companyGST', e.target.value)} placeholder="27AABCU9603R1ZX" />
            </Field>
            <div className="col-span-2">
              <Field label="Address">
                <textarea className="input resize-none" rows={2} value={form.companyAddress} onChange={e => set('companyAddress', e.target.value)} placeholder="123 Business Park, Mumbai" />
              </Field>
            </div>
          </div>
        </Section>

        {/* Invoice defaults */}
        <Section title="Invoice Defaults" subtitle="Default values pre-filled on every new invoice">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Default Currency">
              <select className="input" value={form.defaultCurrency} onChange={e => set('defaultCurrency', e.target.value)}>
                {['₹', '$', '€', '£', '¥', 'AED'].map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Default Tax Rate">
              <select className="input" value={form.defaultTax} onChange={e => set('defaultTax', +e.target.value)}>
                {TAX_RATES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </Field>
            <div className="col-span-2">
              <Field label="Default Terms & Conditions">
                <textarea className="input resize-none" rows={3} value={form.defaultTerms} onChange={e => set('defaultTerms', e.target.value)} placeholder="Payment due within 30 days…" />
              </Field>
            </div>
          </div>
        </Section>

        {/* Data */}
        <Section title="Data Management" subtitle="Export or clear your local data">
          <div className="flex gap-3">
            <button
              className="btn-ghost"
              onClick={() => {
                const data = localStorage.getItem('bf_invoices') || '[]'
                const blob = new Blob([data], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url; a.download = 'billforge-export.json'; a.click()
              }}
            >
              Export JSON Backup
            </button>
            <button
              className="btn-danger"
              onClick={() => {
                if (confirm('This will delete ALL invoices permanently. Are you sure?')) {
                  localStorage.removeItem('bf_invoices')
                  window.location.reload()
                }
              }}
            >
              Clear All Data
            </button>
          </div>
        </Section>
      </div>
    </div>
  )
}
