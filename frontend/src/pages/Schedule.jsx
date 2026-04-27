import { useState } from 'react'
import { useApp } from '../App'
import toast from 'react-hot-toast'

const MODE_CONFIG = {
  Work:    { emoji:'💼', color:'#6366f1', desc:'Regular office hours — social & entertainment blocked' },
  Focus:   { emoji:'🎯', color:'#ef4444', desc:'Deep work sessions — only critical messages get through' },
  Sleep:   { emoji:'🌙', color:'#8b5cf6', desc:'Rest time — emergencies and OTPs only' },
  Commute: { emoji:'🚌', color:'#f59e0b', desc:'Travel time — moderate filtering' },
  Free:    { emoji:'🎉', color:'#10b981', desc:'Personal time — all notifications allowed' },
}

const THRESHOLD_LABELS = {
  0: 'All (no filter)',
  50: 'Moderate (≥50)',
  65: 'Strict (≥65)',
  80: 'Very strict (≥80)',
  88: 'Emergency only (≥88)',
}

export default function Schedule() {
  const { schedule, setSchedule, setCurrentMode, currentMode, API } = useApp()
  const [saving, setSaving] = useState(false)
  const [customThresholds, setCustomThresholds] = useState({
    Work:50, Focus:80, Sleep:88, Commute:50, Free:0
  })

  const updateSchedule = (mode, field, value) => {
    setSchedule(prev => ({ ...prev, [mode]: { ...prev[mode], [field]: value } }))
  }

  const applyNow = async (mode) => {
    setSaving(true)
    await setCurrentMode(mode)
    setSaving(false)
    toast.success(`Switched to ${mode} mode now`, { icon: MODE_CONFIG[mode].emoji })
  }

  const saveAll = () => {
    toast.success('Schedule saved! NotiQ will auto-switch modes at the set times.', { icon:'✓', duration:4000 })
  }

  return (
    <div className="p-6 max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Schedule & Mode Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Set your working hours so NotiQ auto-switches modes and filters notifications at the right times.</p>
      </div>

      {/* Mode schedules */}
      <div className="space-y-3">
        {Object.entries(MODE_CONFIG).map(([mode, cfg]) => {
          const sched = schedule[mode] || { from:'09:00', to:'18:00', enabled:false }
          const isActive = currentMode === mode
          return (
            <div key={mode} className="glass-card p-4" style={{ borderColor: isActive ? `${cfg.color}40` : 'rgba(99,102,241,0.15)', boxShadow: isActive ? `0 0 20px ${cfg.color}15` : 'none' }}>
              <div className="flex items-start gap-4">
                {/* Mode header */}
                <div className="flex items-center gap-2 w-28 flex-shrink-0">
                  <span style={{fontSize:20}}>{cfg.emoji}</span>
                  <div>
                    <div className="font-bold text-sm text-white flex items-center gap-1.5">
                      {mode}
                      {isActive && <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ background:`${cfg.color}20`, color:cfg.color }}>ACTIVE</span>}
                    </div>
                    <div className="text-[10px] text-slate-600 leading-tight">{cfg.desc}</div>
                  </div>
                </div>

                {/* Time pickers */}
                <div className="flex items-center gap-3 flex-1 flex-wrap">
                  <div>
                    <div className="text-[10px] text-slate-500 mb-1 font-medium">FROM</div>
                    <input
                      type="time"
                      value={sched.from}
                      onChange={e => updateSchedule(mode, 'from', e.target.value)}
                      className="rounded-lg px-3 py-1.5 text-sm font-mono font-medium text-white border outline-none focus:ring-2 transition-all"
                      style={{ background:'rgba(30,41,59,0.8)', borderColor:`${cfg.color}30`, colorScheme:'dark' }}
                    />
                  </div>
                  <div className="text-slate-600 font-bold mt-4">→</div>
                  <div>
                    <div className="text-[10px] text-slate-500 mb-1 font-medium">TO</div>
                    <input
                      type="time"
                      value={sched.to}
                      onChange={e => updateSchedule(mode, 'to', e.target.value)}
                      className="rounded-lg px-3 py-1.5 text-sm font-mono font-medium text-white border outline-none focus:ring-2 transition-all"
                      style={{ background:'rgba(30,41,59,0.8)', borderColor:`${cfg.color}30`, colorScheme:'dark' }}
                    />
                  </div>

                  {/* Threshold */}
                  <div className="flex-1 min-w-32">
                    <div className="text-[10px] text-slate-500 mb-1 font-medium">FILTER THRESHOLD</div>
                    <select
                      value={customThresholds[mode]}
                      onChange={e => setCustomThresholds(p => ({...p, [mode]: parseInt(e.target.value)}))}
                      className="w-full rounded-lg px-3 py-1.5 text-xs font-medium text-white border outline-none"
                      style={{ background:'rgba(30,41,59,0.8)', borderColor:`${cfg.color}30` }}
                    >
                      {Object.entries(THRESHOLD_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Enable toggle */}
                  <div className="flex flex-col items-center gap-1">
                    <div className="text-[10px] text-slate-500 font-medium">ENABLED</div>
                    <button
                      onClick={() => updateSchedule(mode, 'enabled', !sched.enabled)}
                      className="relative w-10 h-5 rounded-full transition-colors duration-200"
                      style={{ background: sched.enabled ? cfg.color : '#334155' }}
                    >
                      <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200" style={{ left: sched.enabled ? '1.25rem' : '0.125rem' }} />
                    </button>
                  </div>

                  {/* Apply now */}
                  <button
                    onClick={() => applyNow(mode)}
                    disabled={saving}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:scale-105 mt-4"
                    style={{ background:`${cfg.color}20`, color:cfg.color, border:`1px solid ${cfg.color}30` }}
                  >
                    Apply now
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Save button */}
      <div className="flex items-center gap-3">
        <button onClick={saveAll} className="btn-primary px-6 py-2.5 text-sm">
          Save schedule
        </button>
        <p className="text-xs text-slate-600">Changes are saved to your browser. NotiQ reads your schedule to auto-switch modes.</p>
      </div>

      {/* Quick switch */}
      <div className="glass-card p-4">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Quick manual switch</div>
        <div className="flex items-center gap-2 flex-wrap">
          {Object.entries(MODE_CONFIG).map(([mode, cfg]) => (
            <button
              key={mode}
              onClick={() => applyNow(mode)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105"
              style={{
                background: currentMode === mode ? cfg.color : 'rgba(30,41,59,0.6)',
                color: currentMode === mode ? '#fff' : '#64748b',
                border: currentMode === mode ? `1px solid ${cfg.color}` : '1px solid rgba(148,163,184,0.1)',
                boxShadow: currentMode === mode ? `0 0 16px ${cfg.color}40` : 'none',
              }}
            >
              <span style={{fontSize:16}}>{cfg.emoji}</span> {mode}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-600 mt-3">Manually switching mode overrides your schedule until you set it back to Auto.</p>
      </div>
    </div>
  )
}
