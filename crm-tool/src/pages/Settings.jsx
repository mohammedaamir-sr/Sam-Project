import { useState, useEffect } from 'react';
import { User, Bell, Shield, Palette, Globe, Database, Key, ChevronRight } from 'lucide-react';
import { PageHeader } from '../components/UI';
import { useCRM } from '../context/CRMContext';

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'integrations', label: 'Integrations', icon: Globe },
  { id: 'data', label: 'Data & Privacy', icon: Database },
  { id: 'api', label: 'API Keys', icon: Key },
];

function Toggle({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)} className={`relative w-10 h-6 rounded-full transition-colors ${value ? 'bg-brand-600' : 'bg-surface-hover'}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${value ? 'left-5' : 'left-1'}`} />
    </button>
  );
}

export default function Settings() {
  const { profile: ctxProfile, updateProfile } = useCRM();
  const [active, setActive] = useState('profile');
  const [profile, setProfile] = useState({ ...ctxProfile });
  const [notifs, setNotifs] = useState({ email: true, push: true, deals: true, tasks: true, weekly: false });
  const [theme, setTheme] = useState('dark');
  const [saved, setSaved] = useState(false);

  // Re-sync local form whenever context profile changes (e.g. on mount after nav)
  useEffect(() => {
    setProfile({ ...ctxProfile });
  }, [ctxProfile.name, ctxProfile.email, ctxProfile.role]);

  const save = () => {
    updateProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title="Settings" subtitle="Manage your account and preferences" />

      <div className="flex gap-5">
        {/* Sidebar */}
        <div className="w-52 flex-shrink-0">
          <div className="card p-2 space-y-0.5">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActive(s.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${active===s.id ? 'bg-brand-900/50 text-brand-300 border border-brand-800/50' : 'text-slate-400 hover:bg-surface-hover hover:text-white'}`}>
                <s.icon size={16} />
                {s.label}
                <ChevronRight size={14} className="ml-auto" />
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 card p-6">
          {active === 'profile' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">Profile Information</h2>
                <p className="text-xs text-slate-500">Update your personal details</p>
              </div>
              <div className="flex items-center gap-4 p-4 bg-surface-hover rounded-xl">
                <div className="w-16 h-16 bg-brand-700 border-2 border-brand-600 rounded-full flex items-center justify-center text-xl font-bold text-brand-300">
                  {(profile.name || 'PL').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Profile Photo</p>
                  <p className="text-xs text-slate-500 mb-2">JPG, PNG or GIF. Max 2MB</p>
                  <button className="btn-ghost text-xs py-1.5">Upload Photo</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[['Full Name','name','text'],['Email','email','email'],['Phone','phone','text'],['Role','role','text'],['Timezone','timezone','text']].map(([label,key,type]) => (
                  <div key={key}>
                    <label className="text-xs text-slate-400 mb-1 block">{label}</label>
                    <input className="input" type={type} value={profile[key]} onChange={e => setProfile(p => ({...p,[key]:e.target.value}))} />
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button className="btn-primary" onClick={save}>{saved ? '✓ Saved!' : 'Save Changes'}</button>
              </div>
            </div>
          )}

          {active === 'notifications' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">Notification Preferences</h2>
                <p className="text-xs text-slate-500">Control how you receive alerts</p>
              </div>
              <div className="space-y-3">
                {[
                  ['email','Email notifications','Receive updates via email'],
                  ['push','Push notifications','Browser push alerts'],
                  ['deals','Deal updates','Stage changes and new deals'],
                  ['tasks','Task reminders','Upcoming and overdue tasks'],
                  ['weekly','Weekly digest','Summary every Monday morning'],
                ].map(([key,label,desc]) => (
                  <div key={key} className="flex items-center justify-between p-4 bg-surface-hover rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-white">{label}</p>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                    <Toggle value={notifs[key]} onChange={v => setNotifs(n => ({...n,[key]:v}))} />
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button className="btn-primary" onClick={save}>{saved ? '✓ Saved!' : 'Save Changes'}</button>
              </div>
            </div>
          )}

          {active === 'appearance' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">Appearance</h2>
                <p className="text-xs text-slate-500">Customize the look and feel</p>
              </div>
              <div>
                <p className="text-sm font-medium text-white mb-3">Theme</p>
                <div className="grid grid-cols-3 gap-3">
                  {[['dark','Dark','bg-slate-900'],['light','Light','bg-slate-100'],['system','System','bg-gradient-to-br from-slate-900 to-slate-100']].map(([val,label,bg]) => (
                    <button key={val} onClick={() => setTheme(val)} className={`p-3 rounded-xl border-2 transition ${theme===val ? 'border-brand-500' : 'border-surface-border'}`}>
                      <div className={`h-12 rounded-lg mb-2 ${bg}`} />
                      <p className="text-xs font-medium text-white text-center">{label}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-white mb-3">Accent Color</p>
                <div className="flex gap-2">
                  {['#14b8a6','#3b82f6','#8b5cf6','#f59e0b','#ef4444'].map(c => (
                    <button key={c} className="w-8 h-8 rounded-full border-2 border-transparent hover:border-white transition" style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === 'security' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">Security</h2>
                <p className="text-xs text-slate-500">Protect your account</p>
              </div>
              <div className="space-y-3">
                {['Change Password','Enable Two-Factor Auth','Active Sessions','Login History'].map(item => (
                  <div key={item} className="flex items-center justify-between p-4 bg-surface-hover rounded-xl hover:bg-surface-border/50 cursor-pointer transition">
                    <p className="text-sm text-white">{item}</p>
                    <ChevronRight size={16} className="text-slate-500" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'integrations' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">Integrations</h2>
                <p className="text-xs text-slate-500">Connect external tools</p>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Gmail', desc: 'Sync emails with contacts', connected: true },
                  { name: 'Google Calendar', desc: 'Sync meetings and reminders', connected: true },
                  { name: 'Slack', desc: 'Get deal alerts in Slack', connected: false },
                  { name: 'Zoom', desc: 'Auto-log meeting activities', connected: false },
                  { name: 'WhatsApp Business', desc: 'Send messages from CRM', connected: false },
                ].map(int => (
                  <div key={int.name} className="flex items-center justify-between p-4 bg-surface-hover rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-white">{int.name}</p>
                      <p className="text-xs text-slate-500">{int.desc}</p>
                    </div>
                    <button className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${int.connected ? 'bg-brand-900/50 text-brand-300 border border-brand-700 hover:bg-red-900/30 hover:text-red-300 hover:border-red-700' : 'btn-ghost'}`}>
                      {int.connected ? 'Disconnect' : 'Connect'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === 'api' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">API Keys</h2>
                <p className="text-xs text-slate-500">Manage API access tokens</p>
              </div>
              <div className="p-4 bg-surface-hover rounded-xl font-mono text-sm">
                <p className="text-xs text-slate-500 mb-2">Production API Key</p>
                <div className="flex items-center gap-2">
                  <code className="text-brand-400 flex-1">nxs_live_••••••••••••••••••••••••••••••••</code>
                  <button className="btn-ghost text-xs py-1">Reveal</button>
                </div>
              </div>
              <button className="btn-primary">Generate New Key</button>
            </div>
          )}

          {active === 'data' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-semibold text-white mb-1">Data & Privacy</h2>
                <p className="text-xs text-slate-500">Manage your data</p>
              </div>
              <div className="space-y-3">
                {['Export All Data (CSV)','Export Contacts','Export Deals','Delete Account'].map((item, i) => (
                  <button key={item} className={`w-full flex items-center justify-between p-4 rounded-xl transition text-left ${i===3 ? 'bg-red-900/20 border border-red-800/50 hover:bg-red-900/40 text-red-400' : 'bg-surface-hover hover:bg-surface-border/50 text-white'}`}>
                    <p className="text-sm">{item}</p>
                    <ChevronRight size={16} className="text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
