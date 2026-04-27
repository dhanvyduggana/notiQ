import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../App'
import { LayoutDashboard, BarChart3, Settings, Calendar, Shield, Zap, Wifi, WifiOff, Moon, Sun, Bell } from 'lucide-react'

const NAV = [
  { to:'/', icon:LayoutDashboard, label:'Dashboard' },
  { to:'/analytics', icon:BarChart3, label:'Analytics' },
  { to:'/schedule', icon:Calendar, label:'Schedule' },
  { to:'/settings', icon:Settings, label:'Settings' },
]

const MODE_CONFIG = {
  Work:    { color:'#6366f1', bg:'rgba(99,102,241,0.15)', emoji:'💼' },
  Focus:   { color:'#ef4444', bg:'rgba(239,68,68,0.15)',  emoji:'🎯' },
  Sleep:   { color:'#8b5cf6', bg:'rgba(139,92,246,0.15)', emoji:'🌙' },
  Commute: { color:'#f59e0b', bg:'rgba(245,158,11,0.15)', emoji:'🚌' },
  Free:    { color:'#10b981', bg:'rgba(16,185,129,0.15)', emoji:'🎉' },
}

function CountUp({ value, suffix = '' }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const end = parseFloat(value) || 0
    if (end === 0) { setN(0); return }
    let cur = 0
    const step = end / 60
    const t = setInterval(() => {
      cur = Math.min(cur + step, end)
      setN(cur)
      if (cur >= end) clearInterval(t)
    }, 20)
    return () => clearInterval(t)
  }, [value])
  const display = Number.isInteger(value) ? Math.round(n) : n.toFixed(1)
  return <span>{display}{suffix}</span>
}

export default function Sidebar() {
  const { currentMode, setCurrentMode, stats, filterOn, setFilterOn, isConnected } = useApp()
  const [time, setTime] = useState(new Date())

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const cfg = MODE_CONFIG[currentMode] || MODE_CONFIG.Work
  const noisePct = stats?.noise_pct || 0
  const timeSaved = stats?.time_saved_minutes || 0
  const filtered = stats?.filtered || 0

  return (
    <aside className="w-56 flex-shrink-0 flex flex-col h-full border-r" style={{ background:'rgba(2,6,23,0.95)', borderColor:'rgba(99,102,241,0.12)' }}>
      {/* Logo */}
      <div className="px-4 pt-5 pb-4" style={{ borderBottom:'1px solid rgba(99,102,241,0.1)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background:'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow:'0 0 16px rgba(99,102,241,0.4)' }}>
            <Bell size={14} color="#fff" />
          </div>
          <div>
            <div className="font-bold text-white text-sm tracking-tight">NotiQ</div>
            <div className="text-[9px] text-slate-500 font-medium tracking-widest uppercase">Smart Filter</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="px-2 pt-3 space-y-0.5">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to==='/'} className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 ${
              isActive ? 'text-indigo-300' : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/50'
            }`
          } style={({ isActive }) => isActive ? { background:'rgba(99,102,241,0.15)', color:'#a5b4fc' } : {}}>
            {({ isActive }) => <><Icon size={14} />{label}</>}
          </NavLink>
        ))}
      </nav>

      <div className="flex-1" />

      {/* Current Mode */}
      <div className="px-3 pb-2">
        <div className="rounded-xl p-3" style={{ background: cfg.bg, border:`1px solid ${cfg.color}30` }}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: cfg.color }}>Mode</span>
            <span className="text-[10px] text-slate-500 font-mono">{time.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{fontSize:14}}>{cfg.emoji}</span>
            <span className="text-sm font-bold text-white">{currentMode}</span>
          </div>
        </div>
      </div>

      {/* Filter Toggle */}
      <div className="px-3 pb-2">
        <div className="rounded-xl p-3" style={{ background: filterOn ? 'rgba(99,102,241,0.1)' : 'rgba(30,41,59,0.5)', border: filterOn ? '1px solid rgba(99,102,241,0.25)' : '1px solid rgba(148,163,184,0.1)' }}>
          <div className="flex items-center justify-between mb-0.5">
            <div className="flex items-center gap-1.5">
              <Shield size={12} color={filterOn ? '#818cf8' : '#64748b'} />
              <span className="text-[11px] font-semibold" style={{ color: filterOn ? '#818cf8' : '#64748b' }}>Smart Filter</span>
            </div>
            <button onClick={() => setFilterOn(f=>!f)} className="relative w-9 h-5 rounded-full transition-colors duration-200 flex-shrink-0" style={{ background: filterOn ? '#6366f1' : '#334155' }}>
              <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200" style={{ left: filterOn ? '1.1rem' : '0.125rem' }} />
            </button>
          </div>
          <div className="text-[10px]" style={{ color: filterOn ? '#6366f1' : '#64748b' }}>
            {filterOn ? `${Math.round(noisePct)}% noise blocked` : 'All notifications allowed'}
          </div>
        </div>
      </div>

      {/* Time Saved */}
      <div className="px-3 pb-3">
        <div className="rounded-xl p-3" style={{ background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)' }}>
          <div className="flex items-center gap-1.5 mb-1">
            <Zap size={11} color="#10b981" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Focus Saved</span>
          </div>
          <div className="text-lg font-bold text-emerald-300">~<CountUp value={timeSaved} suffix=" min" /></div>
          <div className="text-[10px] text-emerald-600">{filtered} notifications filtered</div>
        </div>
      </div>

      {/* Connection status */}
      <div className="px-4 pb-4 flex items-center gap-2">
        {isConnected ? <Wifi size={11} className="text-emerald-400" /> : <WifiOff size={11} className="text-red-400" />}
        <span className="text-[10px]" style={{ color: isConnected ? '#34d399' : '#f87171' }}>{isConnected ? 'Live stream active' : 'Reconnecting...'}</span>
      </div>
    </aside>
  )
}
