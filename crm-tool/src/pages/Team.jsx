import { teamMembers } from '../data/dummy';
import { Avatar, PageHeader, formatCurrency } from '../components/UI';
import { Mail, Phone, TrendingUp, Award, Briefcase } from 'lucide-react';

export default function Team() {
  return (
    <div className="animate-fade-in">
      <PageHeader title="Sales Team" subtitle={`${teamMembers.length} members`} />

      <div className="grid grid-cols-2 gap-4">
        {teamMembers.map((m, i) => (
          <div key={m.id} className={`card p-5 hover:border-brand-700 transition group animate-slide-up`} style={{ animationDelay: `${i*80}ms`, animationFillMode:'both' }}>
            <div className="flex items-start gap-4 mb-4">
              <Avatar initials={m.avatar} size="lg" color={['teal','blue','purple','amber'][i % 4]} />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white">{m.name}</h3>
                <p className="text-sm text-slate-400">{m.role}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Mail size={11} />{m.email}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Quota</p>
                <p className={`text-lg font-bold ${m.quota >= 80 ? 'text-brand-400' : m.quota >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{m.quota}%</p>
              </div>
            </div>

            {/* Quota bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Quota attainment</span>
                <span>{m.quota}%</span>
              </div>
              <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${m.quota >= 80 ? 'bg-brand-500' : m.quota >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ width: `${m.quota}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Deals', value: m.deals, icon: Briefcase, color: 'text-blue-400 bg-blue-900/30' },
                { label: 'Revenue', value: formatCurrency(m.revenue), icon: TrendingUp, color: 'text-brand-400 bg-brand-900/30' },
                { label: 'Rank', value: `#${teamMembers.sort((a,b)=>b.revenue-a.revenue).findIndex(x=>x.id===m.id)+1}`, icon: Award, color: 'text-amber-400 bg-amber-900/30' },
              ].map(s => (
                <div key={s.label} className="bg-surface-hover rounded-xl p-3 text-center">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center mx-auto mb-1.5 ${s.color}`}><s.icon size={14} /></div>
                  <p className="text-sm font-bold text-white">{s.value}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Leaderboard */}
      <div className="card p-5 mt-4 animate-slide-up animation-delay-400">
        <h2 className="font-semibold text-white mb-4">Revenue Leaderboard</h2>
        <div className="space-y-3">
          {[...teamMembers].sort((a, b) => b.revenue - a.revenue).map((m, i) => {
            const max = Math.max(...teamMembers.map(x => x.revenue));
            const pct = (m.revenue / max) * 100;
            const medals = ['🥇', '🥈', '🥉', ''];
            return (
              <div key={m.id} className="flex items-center gap-4">
                <span className="text-lg w-6 text-center">{medals[i]}</span>
                <Avatar initials={m.avatar} size="sm" color={['teal','blue','purple','amber'][i % 4]} />
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-white">{m.name}</span>
                    <span className="text-brand-400 font-semibold">{formatCurrency(m.revenue)}</span>
                  </div>
                  <div className="h-2 bg-surface-hover rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-brand-700 to-brand-400 rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
