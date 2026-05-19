import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { revenueData, pipelineData } from '../data/dummy';
import { useCRM } from '../context/CRMContext';
import { PageHeader, formatCurrency } from '../components/UI';
import { TrendingUp, Users, Target, Award } from 'lucide-react';

const COLORS = ['#8b5cf6', '#3b82f6', '#f59e0b', '#14b8a6', '#ef4444'];

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {typeof p.value === 'number' && p.value > 1000 ? formatCurrency(p.value) : p.value}</p>)}
    </div>
  );
};

export default function Reports() {
  const { contacts, deals } = useCRM();

  const statusDist = ['lead','prospect','customer','churned'].map(s => ({ name: s.charAt(0).toUpperCase()+s.slice(1), value: contacts.filter(c => c.status === s).length })).filter(x => x.value > 0);
  const stageDist = ['Discovery','Proposal','Negotiation','Closed Won','Closed Lost'].map(s => ({ name: s, value: deals.filter(d => d.stage === s).length, amount: deals.filter(d => d.stage === s).reduce((sum,d) => sum+d.value, 0) })).filter(x => x.value > 0);
  const totalRevenue = deals.filter(d => d.stage === 'Closed Won').reduce((s, d) => s + d.value, 0);
  const winRate = Math.round((deals.filter(d=>d.stage==='Closed Won').length / deals.filter(d=>['Closed Won','Closed Lost'].includes(d.stage)).length) * 100);

  return (
    <div className="animate-fade-in">
      <PageHeader title="Reports & Analytics" subtitle="Sales performance overview" />

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: formatCurrency(totalRevenue), icon: TrendingUp, color: 'text-brand-400 bg-brand-900/40', trend: '+18% vs last qtr' },
          { label: 'Total Contacts', value: contacts.length, icon: Users, color: 'text-blue-400 bg-blue-900/40', trend: '+3 this week' },
          { label: 'Win Rate', value: `${winRate}%`, icon: Award, color: 'text-amber-400 bg-amber-900/40', trend: '+5% improvement' },
          { label: 'Active Pipeline', value: formatCurrency(deals.filter(d=>!['Closed Won','Closed Lost'].includes(d.stage)).reduce((s,d)=>s+d.value,0)), icon: Target, color: 'text-purple-400 bg-purple-900/40', trend: '5 open deals' },
        ].map((s, i) => (
          <div key={s.label} className={`card p-5 animate-slide-up`} style={{ animationDelay: `${i*80}ms`, animationFillMode:'both' }}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${s.color}`}><s.icon size={20} /></div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-slate-400 mt-0.5">{s.label}</p>
            <p className="text-xs text-brand-400 mt-1">{s.trend}</p>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="card p-5 col-span-2 animate-slide-up animation-delay-200">
          <h2 className="font-semibold text-white mb-1">Revenue vs Target</h2>
          <p className="text-xs text-slate-500 mb-4">Monthly performance over last 6 months</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v/1000}K`} />
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#14b8a6" strokeWidth={2} fill="url(#rv)" />
              <Area type="monotone" dataKey="target" name="Target" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" fill="url(#tg)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 animate-slide-up animation-delay-300">
          <h2 className="font-semibold text-white mb-1">Contacts by Status</h2>
          <p className="text-xs text-slate-500 mb-4">Distribution</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusDist} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {statusDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<Tip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-2 mt-2">
            {statusDist.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-slate-400">
                <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-5 animate-slide-up animation-delay-400">
          <h2 className="font-semibold text-white mb-1">Deals by Stage</h2>
          <p className="text-xs text-slate-500 mb-4">Count per pipeline stage</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stageDist} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="value" name="Deals" radius={[6,6,0,0]}>
                {stageDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5 animate-slide-up animation-delay-500">
          <h2 className="font-semibold text-white mb-1">Pipeline Value by Stage</h2>
          <p className="text-xs text-slate-500 mb-4">Total value (₹) per stage</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stageDist} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v/1000}K`} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="amount" name="Value (₹)" radius={[6,6,0,0]}>
                {stageDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
