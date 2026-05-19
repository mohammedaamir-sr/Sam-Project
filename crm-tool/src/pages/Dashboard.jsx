import { Users, Briefcase, TrendingUp, Target, Phone, Mail, Video, Edit3, CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useCRM } from '../context/CRMContext';
import { StatCard, Avatar, StatusBadge, formatCurrency } from '../components/UI';
import { revenueData, pipelineData } from '../data/dummy';
import { useNavigate } from 'react-router-dom';

const activityIcons = { call: Phone, email: Mail, meeting: Video, note: Edit3 };
const activityColors = { call: 'text-brand-400 bg-brand-900/50', email: 'text-blue-400 bg-blue-900/50', meeting: 'text-purple-400 bg-purple-900/50', note: 'text-amber-400 bg-amber-900/50' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-surface-border rounded-xl p-3 text-xs shadow-xl">
      <p className="text-slate-400 mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {formatCurrency(p.value)}</p>
      ))}
    </div>
  );
};

function getGreeting(name) {
  const hour = new Date().getHours();
  let salutation, emoji;
  if (hour >= 5 && hour < 12)       { salutation = 'Good morning';   emoji = '☀️'; }
  else if (hour >= 12 && hour < 17) { salutation = 'Good afternoon'; emoji = '🌤️'; }
  else if (hour >= 17 && hour < 21) { salutation = 'Good evening';   emoji = '🌆'; }
  else                               { salutation = 'Good night';     emoji = '🌙'; }
  const firstName = (name || 'there').split(' ')[0];
  return `${salutation}, ${firstName} ${emoji}`;
}

export default function Dashboard() {
  const { contacts, deals, tasks, activities, profile } = useCRM();
  const navigate = useNavigate();

  const greeting = getGreeting(profile?.name);
  const totalRevenue = deals.filter(d => d.stage === 'Closed Won').reduce((s, d) => s + d.value, 0);
  const pipelineValue = deals.filter(d => !['Closed Won','Closed Lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0);
  const pendingTasks = tasks.filter(t => !t.done).length;
  const recentContacts = contacts.slice(0, 5);

  return (
    <div className="animate-fade-in">
      {!profile?.name && (
        <div className="mb-4 p-4 bg-brand-900/40 border border-brand-700 rounded-2xl flex items-center justify-between animate-slide-up">
          <div>
            <p className="text-sm font-semibold text-brand-300">Welcome! Set your name to personalise your dashboard</p>
            <p className="text-xs text-slate-400 mt-0.5">Go to Settings → Profile and save your name</p>
          </div>
          <button onClick={() => navigate('/settings')} className="btn-primary text-xs py-1.5 px-3">Set Name</button>
        </div>
      )}
      <div className="mb-6">
        <h1 className="text-2xl font-display text-white">{greeting}</h1>
        <p className="text-slate-400 text-sm mt-1">Here's what's happening with your pipeline today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Contacts" value={contacts.length} icon={Users} trend="+12%" color="brand" delay={0} sub="3 added this week" />
        <StatCard label="Active Deals" value={deals.filter(d => !['Closed Won','Closed Lost'].includes(d.stage)).length} icon={Briefcase} trend="+3" color="blue" delay={100} sub={`Pipeline: ${formatCurrency(pipelineValue)}`} />
        <StatCard label="Revenue Closed" value={formatCurrency(totalRevenue)} icon={TrendingUp} trend="+18%" color="brand" delay={200} sub="This quarter" />
        <StatCard label="Pending Tasks" value={pendingTasks} icon={Target} color="amber" delay={300} sub={`${tasks.filter(t=>t.done).length} completed`} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        {/* Revenue Chart */}
        <div className="card p-5 col-span-2 animate-slide-up animation-delay-400">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-white">Revenue Trend</h2>
              <p className="text-xs text-slate-500">vs monthly target</p>
            </div>
            <span className="text-xs text-brand-400 font-semibold bg-brand-900/40 px-2 py-1 rounded-full">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="tgt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0d9488" strokeWidth={2} fill="url(#rev)" />
              <Area type="monotone" dataKey="target" name="Target" stroke="#3b82f6" strokeWidth={2} strokeDasharray="4 4" fill="url(#tgt)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pipeline */}
        <div className="card p-5 animate-slide-up animation-delay-500">
          <h2 className="font-semibold text-white mb-4">Pipeline Stages</h2>
          <div className="space-y-3">
            {pipelineData.map((p, i) => {
              const maxVal = Math.max(...pipelineData.map(x => x.value));
              const pct = (p.value / maxVal) * 100;
              const colors = ['bg-purple-500', 'bg-blue-500', 'bg-amber-500', 'bg-brand-500'];
              return (
                <div key={p.stage}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{p.stage}</span>
                    <span className="text-white font-semibold">{formatCurrency(p.value)}</span>
                  </div>
                  <div className="h-2 bg-surface-hover rounded-full">
                    <div className={`h-full ${colors[i]} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{p.count} deal{p.count !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {/* Recent contacts */}
        <div className="card p-5 animate-slide-up animation-delay-300">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Recent Contacts</h2>
            <button onClick={() => navigate('/contacts')} className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">All <ArrowRight size={12} /></button>
          </div>
          <div className="space-y-3">
            {recentContacts.map(c => (
              <div key={c.id} className="flex items-center gap-3 hover:bg-surface-hover rounded-xl p-2 -mx-2 cursor-pointer transition" onClick={() => navigate('/contacts')}>
                <Avatar initials={c.avatar} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{c.name}</p>
                  <p className="text-xs text-slate-500 truncate">{c.company}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div className="card p-5 animate-slide-up animation-delay-400">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Activity Feed</h2>
            <span className="text-xs text-slate-500">Today</span>
          </div>
          <div className="space-y-3">
            {activities.slice(0, 5).map(a => {
              const Icon = activityIcons[a.type] || Edit3;
              return (
                <div key={a.id} className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${activityColors[a.type]}`}>
                    <Icon size={13} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white font-medium">{a.contact}</p>
                    <p className="text-xs text-slate-500 truncate">{a.note}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{a.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tasks */}
        <div className="card p-5 animate-slide-up animation-delay-500">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">Upcoming Tasks</h2>
            <button onClick={() => navigate('/tasks')} className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">All <ArrowRight size={12} /></button>
          </div>
          <div className="space-y-2">
            {tasks.slice(0, 5).map(t => (
              <div key={t.id} className="flex items-start gap-3 p-2 rounded-xl hover:bg-surface-hover transition">
                {t.done ? <CheckCircle size={16} className="text-brand-400 flex-shrink-0 mt-0.5" /> : <Circle size={16} className="text-slate-600 flex-shrink-0 mt-0.5" />}
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-medium truncate ${t.done ? 'line-through text-slate-600' : 'text-white'}`}>{t.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{t.due}</p>
                </div>
                <StatusBadge status={t.priority} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
