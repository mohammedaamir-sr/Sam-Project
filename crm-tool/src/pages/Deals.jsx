import { useState } from 'react';
import { Plus, DollarSign, Calendar, User, TrendingUp } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import { StatusBadge, Modal, PageHeader, formatCurrency } from '../components/UI';

const STAGES = ['Discovery', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
const stageColors = {
  'Discovery':   'border-t-purple-500',
  'Proposal':    'border-t-blue-500',
  'Negotiation': 'border-t-amber-500',
  'Closed Won':  'border-t-brand-500',
  'Closed Lost': 'border-t-red-500',
};
const stageBg = {
  'Discovery':   'bg-purple-900/20',
  'Proposal':    'bg-blue-900/20',
  'Negotiation': 'bg-amber-900/20',
  'Closed Won':  'bg-brand-900/20',
  'Closed Lost': 'bg-red-900/20',
};

const emptyDeal = { title: '', contact: '', company: '', value: 0, stage: 'Discovery', probability: 30, closeDate: '', owner: 'Anita R.' };

function DealModal({ onClose, onSave }) {
  const [form, setForm] = useState(emptyDeal);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title="New Deal" onClose={onClose}>
      <div className="space-y-3">
        <div><label className="text-xs text-slate-400 mb-1 block">Deal Title *</label><input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Enterprise License Q2" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-slate-400 mb-1 block">Contact</label><input className="input" value={form.contact} onChange={e => set('contact', e.target.value)} placeholder="Priya Sharma" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Company</label><input className="input" value={form.company} onChange={e => set('company', e.target.value)} placeholder="TechWave" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Value (₹)</label><input className="input" type="number" value={form.value} onChange={e => set('value', +e.target.value)} /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Stage</label>
            <select className="input" value={form.stage} onChange={e => set('stage', e.target.value)}>
              {STAGES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div><label className="text-xs text-slate-400 mb-1 block">Probability (%)</label><input className="input" type="number" min="0" max="100" value={form.probability} onChange={e => set('probability', +e.target.value)} /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Close Date</label><input className="input" type="date" value={form.closeDate} onChange={e => set('closeDate', e.target.value)} /></div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { onSave(form); onClose(); }} disabled={!form.title}>Add Deal</button>
        </div>
      </div>
    </Modal>
  );
}

function DealCard({ deal, onStageChange }) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      draggable
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      className={`bg-surface-DEFAULT border border-surface-border rounded-xl p-3.5 cursor-grab active:cursor-grabbing hover:border-brand-700 transition group ${dragging ? 'opacity-50 scale-95' : ''}`}
    >
      <p className="text-sm font-semibold text-white mb-1 leading-snug">{deal.title}</p>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2"><User size={11} />{deal.contact}</div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-brand-400">{formatCurrency(deal.value)}</span>
        <span className="text-xs text-slate-500">{deal.probability}%</span>
      </div>
      {deal.closeDate && (
        <div className="flex items-center gap-1 text-xs text-slate-600 mt-2"><Calendar size={10} />{deal.closeDate}</div>
      )}
      <div className="mt-2 pt-2 border-t border-surface-border flex items-center gap-1">
        <div className="h-1.5 flex-1 bg-surface-hover rounded-full overflow-hidden">
          <div className="h-full bg-brand-600 rounded-full" style={{ width: `${deal.probability}%` }} />
        </div>
      </div>
    </div>
  );
}

export default function Deals() {
  const { deals, addDeal, updateDeal } = useCRM();
  const [showAdd, setShowAdd] = useState(false);
  const [view, setView] = useState('kanban');

  const byStage = (stage) => deals.filter(d => d.stage === stage);
  const stageValue = (stage) => byStage(stage).reduce((s, d) => s + d.value, 0);
  const totalPipeline = deals.filter(d => !['Closed Won','Closed Lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0);
  const closedWon = deals.filter(d => d.stage === 'Closed Won').reduce((s, d) => s + d.value, 0);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Pipeline" subtitle={`${deals.length} deals · ${formatCurrency(totalPipeline)} pipeline`}>
        <div className="flex items-center bg-surface-card border border-surface-border rounded-xl p-1">
          {['kanban','list'].map(v => (
            <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${view===v ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white'}`}>
              {v.charAt(0).toUpperCase()+v.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setShowAdd(true)}><Plus size={15} />Add Deal</button>
      </PageHeader>

      {/* Summary strip */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Pipeline', value: formatCurrency(totalPipeline), color: 'text-blue-400' },
          { label: 'Closed Won', value: formatCurrency(closedWon), color: 'text-brand-400' },
          { label: 'Win Rate', value: `${Math.round((deals.filter(d=>d.stage==='Closed Won').length / deals.length)*100)}%`, color: 'text-amber-400' },
          { label: 'Avg Deal', value: formatCurrency(Math.round(deals.reduce((s,d)=>s+d.value,0)/deals.length)), color: 'text-purple-400' },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <TrendingUp size={16} className={s.color} />
            <div><p className={`text-base font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-slate-500">{s.label}</p></div>
          </div>
        ))}
      </div>

      {view === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map(stage => (
            <div key={stage} className={`flex-shrink-0 w-60 card border-t-2 ${stageColors[stage]} p-3`}
              onDragOver={e => e.preventDefault()}
              onDrop={() => {}}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs font-bold text-white">{stage}</p>
                  <p className="text-xs text-slate-500">{byStage(stage).length} · {formatCurrency(stageValue(stage))}</p>
                </div>
                <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${stageBg[stage]} text-white`}>{byStage(stage).length}</span>
              </div>
              <div className="space-y-2">
                {byStage(stage).map(d => <DealCard key={d.id} deal={d} onStageChange={(s) => updateDeal(d.id, { stage: s })} />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-surface-border">
              {['Deal','Contact','Stage','Value','Probability','Close Date'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase px-5 py-3">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-surface-border">
              {deals.map((d, i) => (
                <tr key={d.id} className="hover:bg-surface-hover/50 transition animate-slide-up" style={{ animationDelay: `${i*40}ms`, animationFillMode:'both' }}>
                  <td className="px-5 py-3"><p className="text-sm font-medium text-white">{d.title}</p><p className="text-xs text-slate-500">{d.owner}</p></td>
                  <td className="px-5 py-3"><p className="text-sm text-slate-300">{d.contact}</p><p className="text-xs text-slate-500">{d.company}</p></td>
                  <td className="px-5 py-3"><StatusBadge status={d.stage} /></td>
                  <td className="px-5 py-3 text-sm font-bold text-brand-400">{formatCurrency(d.value)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-surface-hover rounded-full"><div className="h-full bg-brand-600 rounded-full" style={{ width: `${d.probability}%` }} /></div>
                      <span className="text-xs text-slate-400 w-8">{d.probability}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{d.closeDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showAdd && <DealModal onClose={() => setShowAdd(false)} onSave={addDeal} />}
    </div>
  );
}
