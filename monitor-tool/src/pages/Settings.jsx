import { useState } from 'react'
import { Save, CheckCircle, RefreshCw, Bell, Shield, Monitor, Database } from 'lucide-react'

function Toggle({ value, onChange }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-9 h-5 rounded-full transition-all duration-200 ${value ? 'bg-cyan' : 'bg-line'}`}
    >
      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${value ? 'left-4' : 'left-0.5'}`} />
    </button>
  )
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="panel panel-corners p-5 space-y-4">
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <Icon size={14} className="text-cyan" />
        <h2 className="font-display font-semibold text-white text-sm tracking-widest uppercase">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const [config, setConfig] = useState({
    refreshInterval: 1,
    retentionDays: 30,
    alertEmail: 'ops@nexus.io',
    slackWebhook: '',
    criticalThresholdCpu: 90,
    criticalThresholdMem: 90,
    warningThresholdCpu: 75,
    warningThresholdMem: 80,
    emailAlerts: true,
    slackAlerts: false,
    smsAlerts: false,
    autoAck: false,
    darkMode: true,
    compactView: false,
    showSparklines: true,
    scanlines: true,
  })

  const set = (k, v) => setConfig(p => ({ ...p, [k]: v }))
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2500) }

  return (
    <div className="p-5 space-y-4 animate-fade-up max-w-3xl">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-[9px] text-muted tracking-[0.3em] mb-1">// configuration</p>
          <h1 className="font-display font-bold text-white text-2xl tracking-widest">SETTINGS</h1>
        </div>
        <button
          onClick={save}
          className={`flex items-center gap-2 px-4 py-2 rounded-sm font-mono text-xs tracking-widest transition-all ${
            saved ? 'bg-lime/20 border border-lime/40 text-lime' : 'bg-cyan/20 border border-cyan/40 text-cyan hover:bg-cyan/30'
          }`}
        >
          {saved ? <><CheckCircle size={13} /> SAVED</> : <><Save size={13} /> SAVE CHANGES</>}
        </button>
      </div>

      <Section title="Monitoring" icon={Monitor}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="font-mono text-[9px] text-muted tracking-widest block mb-2">REFRESH INTERVAL (seconds)</label>
            <select
              className="w-full bg-bg border border-line rounded-sm px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-cyan"
              value={config.refreshInterval}
              onChange={e => set('refreshInterval', +e.target.value)}
            >
              {[1,2,5,10,30].map(v => <option key={v} value={v}>{v}s</option>)}
            </select>
          </div>
          <div>
            <label className="font-mono text-[9px] text-muted tracking-widest block mb-2">DATA RETENTION (days)</label>
            <input
              type="number" min="1" max="365"
              className="w-full bg-bg border border-line rounded-sm px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-cyan"
              value={config.retentionDays}
              onChange={e => set('retentionDays', +e.target.value)}
            />
          </div>
        </div>
      </Section>

      <Section title="Alert Thresholds" icon={Bell}>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'CPU WARNING %', key: 'warningThresholdCpu', color: 'text-amber' },
            { label: 'MEM WARNING %', key: 'warningThresholdMem', color: 'text-amber' },
            { label: 'CPU CRITICAL %', key: 'criticalThresholdCpu', color: 'text-red' },
            { label: 'MEM CRITICAL %', key: 'criticalThresholdMem', color: 'text-red' },
          ].map(f => (
            <div key={f.key}>
              <label className={`font-mono text-[9px] tracking-widest block mb-2 ${f.color}`}>{f.label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="range" min="50" max="99"
                  className="flex-1"
                  value={config[f.key]}
                  onChange={e => set(f.key, +e.target.value)}
                />
                <span className={`font-display font-bold text-sm w-10 text-right ${f.color}`}>{config[f.key]}%</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Notifications" icon={Bell}>
        <div className="space-y-3">
          {[
            { label: 'EMAIL ALERTS',    key: 'emailAlerts' },
            { label: 'SLACK ALERTS',    key: 'slackAlerts' },
            { label: 'SMS ALERTS',      key: 'smsAlerts' },
            { label: 'AUTO-ACKNOWLEDGE INFO', key: 'autoAck' },
          ].map(f => (
            <div key={f.key} className="flex items-center justify-between py-2 border-b border-line last:border-0">
              <span className="font-mono text-[10px] text-soft tracking-widest">{f.label}</span>
              <Toggle value={config[f.key]} onChange={v => set(f.key, v)} />
            </div>
          ))}
        </div>
        <div>
          <label className="font-mono text-[9px] text-muted tracking-widest block mb-2">ALERT EMAIL</label>
          <input
            type="email"
            className="w-full bg-bg border border-line rounded-sm px-3 py-2 font-mono text-xs text-white focus:outline-none focus:border-cyan"
            value={config.alertEmail}
            onChange={e => set('alertEmail', e.target.value)}
          />
        </div>
      </Section>

      <Section title="Display" icon={Monitor}>
        <div className="space-y-3">
          {[
            { label: 'DARK MODE',     key: 'darkMode' },
            { label: 'COMPACT VIEW',  key: 'compactView' },
            { label: 'SHOW SPARKLINES',key: 'showSparklines' },
            { label: 'SCANLINES EFFECT', key: 'scanlines' },
          ].map(f => (
            <div key={f.key} className="flex items-center justify-between py-2 border-b border-line last:border-0">
              <span className="font-mono text-[10px] text-soft tracking-widest">{f.label}</span>
              <Toggle value={config[f.key]} onChange={v => set(f.key, v)} />
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
