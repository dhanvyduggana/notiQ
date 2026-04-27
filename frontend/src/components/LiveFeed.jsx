import { useState, useMemo } from 'react'
import { useApp } from '../App'
import NotificationCard from './NotificationCard'
import { Eye, EyeOff, RefreshCw, Filter } from 'lucide-react'

const MODES = [
  { name:'Work',    emoji:'💼', color:'#6366f1' },
  { name:'Focus',   emoji:'🎯', color:'#ef4444' },
  { name:'Sleep',   emoji:'🌙', color:'#8b5cf6' },
  { name:'Commute', emoji:'🚌', color:'#f59e0b' },
  { name:'Free',    emoji:'🎉', color:'#10b981' },
]

const SOURCES = ['All','WhatsApp','Gmail','Instagram','LinkedIn','Zomato','Paytm','News','YouTube']

export default function LiveFeed() {
  const { filterOn, setFilterOn, currentMode, setCurrentMode, notifications } = useApp()
  const [showAll, setShowAll] = useState(false)
  const [sourceFilter, setSourceFilter] = useState('All')
  const [labelFilter, setLabelFilter] = useState('All')
  const [refreshKey, setRefreshKey] = useState(0)

  const filtered = useMemo(() => {
    let list = [...notifications]
    if (sourceFilter !== 'All') list = list.filter(n => n.source === sourceFilter)
    if (labelFilter !== 'All') list = list.filter(n => n.urgency_label === labelFilter)
    if (!showAll && filterOn) list = list.filter(n => n.status === 'delivered')
    return list.slice(0, 80)
  }, [notifications, sourceFilter, labelFilter, showAll, filterOn, refreshKey])

  const delivered = notifications.filter(n => n.status === 'delivered').length
  const total = notifications.length
  const noisePct = total > 0 ? Math.round(((total - delivered) / total) * 100) : 0

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Before/After banner */}
      <div className={`rounded-xl p-3 flex items-center justify-between transition-all duration-300`} style={{
        background: showAll ? 'rgba(239,68,68,0.08)' : 'rgba(99,102,241,0.08)',
        border: showAll ? '1px solid rgba(239,68,68,0.25)' : '1px solid rgba(99,102,241,0.2)',
      }}>
        <div>
          <div className="text-xs font-bold" style={{ color: showAll ? '#f87171' : '#818cf8' }}>
            {showAll
              ? `⚠ BEFORE: All ${total} notifications — chaos mode`
              : `✓ AFTER: ${delivered} shown · ${noisePct}% noise blocked by NotiQ`}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            {showAll ? 'This is your phone without NotiQ' : 'Smart filter protecting your focus'}
          </div>
        </div>
        <button onClick={() => setShowAll(s=>!s)} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105" style={{ background: showAll ? '#ef4444' : '#6366f1', color:'#fff' }}>
          {showAll ? <><EyeOff size={11}/> Filtered view</> : <><Eye size={11}/> Show chaos</>}
        </button>
      </div>

      {/* Mode selector */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {MODES.map(m => {
          const active = currentMode === m.name
          return (
            <button key={m.name} onClick={() => setCurrentMode(m.name)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 hover:scale-105"
              style={{
                background: active ? m.color : 'rgba(30,41,59,0.6)',
                color: active ? '#fff' : '#64748b',
                border: active ? `1px solid ${m.color}` : '1px solid rgba(148,163,184,0.1)',
                boxShadow: active ? `0 0 12px ${m.color}40` : 'none',
              }}>
              <span style={{fontSize:12}}>{m.emoji}</span>{m.name}
            </button>
          )
        })}
        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={() => setFilterOn(f=>!f)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all" style={{ background: filterOn ? 'rgba(99,102,241,0.2)' : 'rgba(30,41,59,0.5)', color: filterOn ? '#818cf8' : '#64748b', border: filterOn ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(148,163,184,0.1)' }}>
            <Filter size={11}/> {filterOn ? 'Filter ON' : 'Filter OFF'}
          </button>
          <button onClick={() => setRefreshKey(k=>k+1)} className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-600 hover:text-slate-300 transition-colors">
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Source + Label filters */}
      <div className="flex gap-2 flex-wrap">
        <div className="flex gap-1 flex-wrap">
          {SOURCES.map(s => (
            <button key={s} onClick={() => setSourceFilter(s)} className="px-2 py-1 rounded-lg text-[10px] font-semibold transition-all" style={{
              background: sourceFilter===s ? 'rgba(99,102,241,0.2)' : 'rgba(15,23,42,0.6)',
              color: sourceFilter===s ? '#a5b4fc' : '#475569',
              border: sourceFilter===s ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(148,163,184,0.08)',
            }}>{s}</button>
          ))}
        </div>
        <div className="flex gap-1">
          {['All','critical','high','medium','low','spam'].map(l => (
            <button key={l} onClick={() => setLabelFilter(l)} className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-all ${labelFilter===l ? `badge-${l === 'All' ? 'low' : l}` : ''}`} style={{
              background: labelFilter===l ? undefined : 'rgba(15,23,42,0.6)',
              color: labelFilter===l ? undefined : '#475569',
              border: labelFilter===l ? undefined : '1px solid rgba(148,163,184,0.08)',
            }}>{l}</button>
          ))}
        </div>
      </div>

      {/* Feed count */}
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs font-semibold text-slate-300">Live Feed</span>
        <span className="text-[11px] text-slate-600">· {filtered.length} notifications</span>
      </div>

      {/* Notification list */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-600">
            <div className="text-3xl mb-2">🎉</div>
            <div className="text-sm font-medium text-slate-400">All clear!</div>
            <div className="text-xs">No notifications match your filters</div>
          </div>
        ) : (
          filtered.map(n => (
            <NotificationCard key={`${n.id}-${n.user_feedback}`} notif={n} showAll={showAll || !filterOn} />
          ))
        )}
      </div>
    </div>
  )
}
