import { useState } from 'react';
import { Search, Plus, Filter, Mail, Phone, Trash2, Edit2, X } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import { Avatar, StatusBadge, Modal, PageHeader, formatCurrency } from '../components/UI';

const emptyContact = { name: '', email: '', phone: '', company: '', role: '', status: 'lead', location: '', value: 0, tags: [] };

function ContactModal({ contact, onClose, onSave }) {
  const [form, setForm] = useState(contact || emptyContact);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={contact ? 'Edit Contact' : 'New Contact'} onClose={onClose}>
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-slate-400 mb-1 block">Full Name *</label><input className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Priya Sharma" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Company</label><input className="input" value={form.company} onChange={e => set('company', e.target.value)} placeholder="TechWave Pvt Ltd" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Email</label><input className="input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="priya@company.com" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Phone</label><input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Role</label><input className="input" value={form.role} onChange={e => set('role', e.target.value)} placeholder="CTO" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Location</label><input className="input" value={form.location} onChange={e => set('location', e.target.value)} placeholder="Bengaluru" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Status</label>
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              {['lead','prospect','customer','churned'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
            </select>
          </div>
          <div><label className="text-xs text-slate-400 mb-1 block">Deal Value (₹)</label><input className="input" type="number" value={form.value} onChange={e => set('value', +e.target.value)} /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { onSave(form); onClose(); }} disabled={!form.name}>Save Contact</button>
        </div>
      </div>
    </Modal>
  );
}

function ContactDetail({ contact, onClose, onEdit }) {
  return (
    <Modal title="Contact Details" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar initials={contact.avatar || contact.name.slice(0,2).toUpperCase()} size="lg" />
          <div>
            <h3 className="text-lg font-semibold text-white">{contact.name}</h3>
            <p className="text-sm text-slate-400">{contact.role} — {contact.company}</p>
            <div className="mt-1"><StatusBadge status={contact.status} /></div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[['Email', contact.email, Mail], ['Phone', contact.phone, Phone]].map(([label, val, Icon]) => (
            <div key={label} className="bg-surface-hover rounded-xl p-3">
              <p className="text-xs text-slate-500 flex items-center gap-1 mb-1"><Icon size={11} />{label}</p>
              <p className="text-sm text-white">{val || '—'}</p>
            </div>
          ))}
          <div className="bg-surface-hover rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Location</p>
            <p className="text-sm text-white">{contact.location || '—'}</p>
          </div>
          <div className="bg-surface-hover rounded-xl p-3">
            <p className="text-xs text-slate-500 mb-1">Deal Value</p>
            <p className="text-sm text-white font-semibold">{formatCurrency(contact.value || 0)}</p>
          </div>
        </div>
        {contact.tags?.length > 0 && (
          <div>
            <p className="text-xs text-slate-500 mb-2">Tags</p>
            <div className="flex flex-wrap gap-2">
              {contact.tags.map(t => <span key={t} className="text-xs bg-surface-hover border border-surface-border px-2 py-0.5 rounded-full text-slate-300">{t}</span>)}
            </div>
          </div>
        )}
        <div className="flex gap-2 pt-2">
          <button className="btn-primary flex-1" onClick={onEdit}>Edit Contact</button>
          <button className="btn-ghost flex-1" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Contacts() {
  const { contacts, addContact, updateContact, deleteContact } = useCRM();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);

  const filtered = contacts.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.company.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || c.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="animate-fade-in">
      <PageHeader title="Contacts" subtitle={`${contacts.length} total contacts`}>
        <button className="btn-ghost"><Filter size={15} />Filter</button>
        <button className="btn-primary" onClick={() => setShowAdd(true)}><Plus size={15} />Add Contact</button>
      </PageHeader>

      {/* Search + filters */}
      <div className="flex items-center gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3 top-3 text-slate-500" />
          <input className="input pl-9" placeholder="Search contacts…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex items-center gap-1 bg-surface-card border border-surface-border rounded-xl p-1">
          {['all','lead','prospect','customer','churned'].map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filter === s ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-hover'}`}>
              {s.charAt(0).toUpperCase()+s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-surface-border">
              {['Contact','Company','Status','Value','Last Contact','Actions'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wider px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {filtered.map((c, i) => (
              <tr key={c.id} className="hover:bg-surface-hover/50 transition cursor-pointer animate-slide-up" style={{ animationDelay: `${i * 40}ms`, animationFillMode: 'both' }} onClick={() => setSelected(c)}>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar initials={c.avatar} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-white">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <p className="text-sm text-slate-300">{c.company}</p>
                  <p className="text-xs text-slate-500">{c.role}</p>
                </td>
                <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                <td className="px-5 py-3 text-sm font-semibold text-white">{formatCurrency(c.value)}</td>
                <td className="px-5 py-3 text-xs text-slate-500">{c.lastContact}</td>
                <td className="px-5 py-3" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setEditing(c)} className="p-1.5 rounded-lg text-slate-500 hover:text-brand-400 hover:bg-brand-900/30 transition"><Edit2 size={13} /></button>
                    <button onClick={() => deleteContact(c.id)} className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-900/30 transition"><Trash2 size={13} /></button>
                    <a href={`mailto:${c.email}`} onClick={e=>e.stopPropagation()} className="p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-blue-900/30 transition"><Mail size={13} /></a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <Users size={32} className="mx-auto mb-2 text-slate-700" />
            <p>No contacts found</p>
          </div>
        )}
      </div>

      {showAdd && <ContactModal onClose={() => setShowAdd(false)} onSave={addContact} />}
      {editing && <ContactModal contact={editing} onClose={() => setEditing(null)} onSave={(d) => updateContact(editing.id, d)} />}
      {selected && !editing && (
        <ContactDetail contact={selected} onClose={() => setSelected(null)} onEdit={() => { setEditing(selected); setSelected(null); }} />
      )}
    </div>
  );
}
