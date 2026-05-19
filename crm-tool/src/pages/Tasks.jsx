import { useState } from 'react';
import { CheckCircle, Circle, Plus, Clock, Trash2 } from 'lucide-react';
import { useCRM } from '../context/CRMContext';
import { StatusBadge, Modal, PageHeader } from '../components/UI';

function AddTaskModal({ onClose, onSave }) {
  const [form, setForm] = useState({ title: '', contact: '', due: '', priority: 'medium' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title="New Task" onClose={onClose}>
      <div className="space-y-3">
        <div><label className="text-xs text-slate-400 mb-1 block">Task Title *</label><input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Follow up on proposal…" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-slate-400 mb-1 block">Contact</label><input className="input" value={form.contact} onChange={e => set('contact', e.target.value)} placeholder="Priya Sharma" /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Due Date</label><input className="input" type="date" value={form.due} onChange={e => set('due', e.target.value)} /></div>
          <div><label className="text-xs text-slate-400 mb-1 block">Priority</label>
            <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
              {['high','medium','low'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { onSave(form); onClose(); }} disabled={!form.title}>Add Task</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Tasks() {
  const { tasks, toggleTask, addTask } = useCRM();
  const [filter, setFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const filtered = tasks.filter(t => {
    if (filter === 'pending') return !t.done;
    if (filter === 'done') return t.done;
    if (filter === 'today') return t.due === today && !t.done;
    if (filter === 'high') return t.priority === 'high' && !t.done;
    return true;
  });

  const pending = tasks.filter(t => !t.done).length;
  const done = tasks.filter(t => t.done).length;
  const overdue = tasks.filter(t => !t.done && t.due < today).length;

  const priorityOrder = { high: 0, medium: 1, low: 2 };
  const sorted = [...filtered].sort((a, b) => (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3));

  return (
    <div className="animate-fade-in">
      <PageHeader title="Tasks" subtitle={`${pending} pending · ${done} done`}>
        <button className="btn-primary" onClick={() => setShowAdd(true)}><Plus size={15} />Add Task</button>
      </PageHeader>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Pending', value: pending, color: 'text-amber-400 bg-amber-900/30' },
          { label: 'Completed', value: done, color: 'text-brand-400 bg-brand-900/30' },
          { label: 'Overdue', value: overdue, color: 'text-red-400 bg-red-900/30' },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
              <Clock size={18} />
            </div>
            <div><p className="text-xl font-bold text-white">{s.value}</p><p className="text-xs text-slate-500">{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 bg-surface-card border border-surface-border rounded-xl p-1 w-fit mb-4">
        {[['all','All'],['pending','Pending'],['done','Done'],['today','Today'],['high','High Priority']].map(([val,label]) => (
          <button key={val} onClick={() => setFilter(val)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filter===val ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white hover:bg-surface-hover'}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-2">
        {sorted.map((task, i) => {
          const isOverdue = !task.done && task.due < today;
          return (
            <div key={task.id} className={`card p-4 flex items-center gap-4 hover:bg-surface-hover/50 transition group animate-slide-up`} style={{ animationDelay: `${i*40}ms`, animationFillMode:'both' }}>
              <button onClick={() => toggleTask(task.id)} className="flex-shrink-0 transition-transform hover:scale-110">
                {task.done
                  ? <CheckCircle size={20} className="text-brand-400" />
                  : <Circle size={20} className="text-slate-600 group-hover:text-slate-400" />
                }
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${task.done ? 'line-through text-slate-600' : 'text-white'}`}>{task.title}</p>
                {task.contact && <p className="text-xs text-slate-500 mt-0.5">{task.contact}</p>}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <StatusBadge status={task.priority} />
                <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-400' : 'text-slate-500'}`}>
                  <Clock size={11} />
                  {task.due || '—'}
                  {isOverdue && <span className="font-semibold"> · Overdue</span>}
                </div>
              </div>
            </div>
          );
        })}
        {sorted.length === 0 && (
          <div className="text-center py-16 text-slate-600">
            <CheckCircle size={36} className="mx-auto mb-3 text-slate-700" />
            <p className="text-sm">No tasks here. Add one or change filter.</p>
          </div>
        )}
      </div>

      {showAdd && <AddTaskModal onClose={() => setShowAdd(false)} onSave={addTask} />}
    </div>
  );
}
