import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Trash2, RotateCcw, Download, ShieldOff, Shield } from 'lucide-react'
import { useApp } from '../App'

const SOURCES = ['WhatsApp','Gmail','Instagram','LinkedIn','Zomato','Paytm','News','YouTube']
const SOURCE_COLORS = { WhatsApp:'#25d366', Gmail:'#ea4335', Instagram:'#e1306c', LinkedIn:'#0a66c2', Zomato:'#e23744', Paytm:'#00baf2', News:'#ff6b00', YouTube:'#ff0000' }

function Section({ title, children }) {
  return (
    <div className="glass-card p-5">
      <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{title}</div>
      {children}
    </div>
  )
}

export default function Settings() {
  const { API } = useApp()
  const [prefs, setPrefs] = useState([])
  const [blocked, setBlocked] = useState([])

  const load = () => {
    fetch(`${API}/api/preferences`).then(r=>r.json()).then(d=>{ setPrefs(d.preferences||[]); setBlocked(d.blocked_senders||[]) }).catch(()=>{})
  }
  useEffect(() => { load() }, [])

  const getPref = src => prefs.find(p=>p.source===src)

  const handleBlacklist = async (src, block) => {
    await fetch(`${API}/api/preferences/${src}/blacklist`, { method: block ? 'POST' : 'DELETE' })
    load()
    toast[block?'error':'success'](`${src} ${block?'blacklisted':'unblacklisted'}`, { icon: block?'🚫':'✓' })
  }

  const handleUnblockSender = async (sender) => {
    await fetch(`${API}/api/preferences/senders/${encodeURIComponent(sender)}`, { method:'DELETE' })
    load()
    toast.success(`${sender} unblocked`, { icon:'✓' })
  }

  const handleReset = async () => {
    if (!window.confirm('Reset all learned preferences?')) return
    await fetch(`${API}/api/preferences/reset`, { method:'POST' })
    load()
    toast.success('All preferences reset', { icon:'🔄' })
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ prefs, blocked_senders:blocked, exported:new Date().toISOString() }, null, 2)], { type:'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download='notiq-data.json'; a.click()
    toast.success('Data exported', { icon:'📥' })
  }

  return (
    <div className="p-6 max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage notification sources, blocked senders, and preferences.</p>
      </div>

      <Section title="Source control">
        <div className="space-y-3">
          {SOURCES.map(src => {
            const p = getPref(src)
            const bl = p?.is_blacklisted
            const ratio = p?.allowed_ratio || 1
            const color = SOURCE_COLORS[src]
            return (
              <div key={src} className="flex items-center gap-4 py-2.5 border-b last:border-0" style={{ borderColor:'rgba(148,163,184,0.06)' }}>
                <div className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background:color }}>
                  {src[0]}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-white">{src}</div>
                  <div className="text-[10px] text-slate-600">
                    Allow ratio: {Math.round(ratio*100)}% · {bl ? '🚫 Blacklisted' : '✓ Active'}
                    {ratio < 1 && ` · Learned from your blocks`}
                  </div>
                </div>
                <button onClick={() => handleBlacklist(src, !bl)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:scale-105" style={{ background: bl ? 'rgba(239,68,68,0.15)' : 'rgba(30,41,59,0.7)', color: bl ? '#f87171' : '#64748b', border: bl ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(148,163,184,0.1)' }}>
                  {bl ? <><ShieldOff size={11}/> Unblock</> : <><Shield size={11}/> Blacklist</>}
                </button>
              </div>
            )
          })}
        </div>
      </Section>

      <Section title={`Blocked senders (${blocked.length})`}>
        {blocked.length === 0 ? (
          <div className="text-sm text-slate-600 text-center py-6">No blocked senders yet. Block a sender from any notification card.</div>
        ) : (
          <div className="space-y-2">
            {blocked.map(b => (
              <div key={b.sender} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor:'rgba(148,163,184,0.06)' }}>
                <div>
                  <div className="text-sm font-medium text-white">{b.sender}</div>
                  <div className="text-[10px] text-slate-600">from {b.source} · blocked {new Date(b.blocked_at).toLocaleDateString()}</div>
                </div>
                <button onClick={() => handleUnblockSender(b.sender)} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs transition-all hover:scale-105" style={{ background:'rgba(239,68,68,0.1)', color:'#f87171', border:'1px solid rgba(239,68,68,0.2)' }}>
                  <Trash2 size={11}/> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Data management">
        <div className="flex gap-3">
          <button onClick={handleReset} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105" style={{ background:'rgba(239,68,68,0.12)', color:'#f87171', border:'1px solid rgba(239,68,68,0.25)' }}>
            <RotateCcw size={14}/> Reset learning data
          </button>
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105" style={{ background:'rgba(99,102,241,0.12)', color:'#818cf8', border:'1px solid rgba(99,102,241,0.25)' }}>
            <Download size={14}/> Export data
          </button>
        </div>
        <p className="text-[11px] text-slate-600 mt-3">Resetting clears all learned preferences and blocked senders. Your schedule settings are preserved.</p>
      </Section>
    </div>
  )
}
