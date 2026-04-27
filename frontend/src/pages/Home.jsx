import { useState, useEffect } from 'react'
import { useApp } from '../App'
import LiveFeed from '../components/LiveFeed'
import StatsPanel from '../components/StatsPanel'
import { Bell, Filter, Clock, TrendingDown, Zap } from 'lucide-react'

function CountUp({ to, suffix = '' }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const end = parseFloat(to) || 0
    if (end === 0) { setN(0); return }
    let cur = 0
    const step = end / 60
    const t = setInterval(() => { cur = Math.min(cur + step, end); setN(cur); if (cur >= end) clearInterval(t) }, 20)
    return () => clearInterval(t)
  }, [to])
  const display = Number.isInteger(to) ? Math.round(n) : n.toFixed(1)
  return <>{display}{suffix}</>
}

function StatCard({ icon: Icon, label, value, suffix, sub, color, glow }) {
  return (
    <div className="stat-card flex flex-col gap-2" style={{ boxShadow: glow ? `0 0 24px ${color}25` : 'none' }}>
      <div className="flex items-center justify-between">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background:`${color}20`, border:`1px solid ${color}30` }}>
          <Icon size={15} color={color} />
        </div>
        <span className="text-[10px] text-slate-600 font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">
        <CountUp to={value} suffix={suffix} />
      </div>
      <div className="text-[11px] text-slate-600">{sub}</div>
    </div>
  )
}

export default function Home() {
  const { stats } = useApp()

  return (
    <div className="p-5 flex flex-col h-full gap-4" style={{ minHeight: 0 }}>
      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <StatCard icon={Bell}        label="Received"     value={stats.total||0}               suffix=""     sub="total notifications"          color="#6366f1" glow />
        <StatCard icon={Filter}      label="Noise cut"    value={stats.noise_pct||0}            suffix="%"    sub={`${stats.filtered||0} blocked`} color="#10b981" glow />
        <StatCard icon={Clock}       label="Time saved"   value={stats.time_saved_minutes||0}   suffix=" min" sub="focus time protected"         color="#8b5cf6" />
        <StatCard icon={TrendingDown} label="Delivered"   value={stats.delivered||0}            suffix=""     sub="notifications passed through"  color="#f59e0b" />
      </div>

      {/* Main panel */}
      <div className="flex-1 grid gap-4 min-h-0" style={{ gridTemplateColumns:'1fr 280px' }}>
        {/* Live feed */}
        <div className="glass-card p-4 flex flex-col min-h-0">
          <LiveFeed />
        </div>

        {/* Stats */}
        <div className="overflow-y-auto min-h-0 pr-0.5">
          <StatsPanel />
        </div>
      </div>
    </div>
  )
}
