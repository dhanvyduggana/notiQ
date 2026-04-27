import { useApp } from '../App'
import { Shield, AlertTriangle } from 'lucide-react'

const MODE_DESCS = {
  Work:    'Work hours — social & entertainment blocked',
  Focus:   'Focus mode — critical messages only',
  Sleep:   'Sleep mode — emergencies & OTPs only',
  Commute: 'Commute mode — moderate filtering',
  Free:    'Free time — all notifications allowed',
}

export default function Header() {
  const { currentMode, filterOn, isConnected, stats } = useApp()
  const isFocus = currentMode === 'Focus' && filterOn

  return (
    <header className="h-13 flex items-center justify-between px-5 flex-shrink-0" style={{ background:'rgba(2,6,23,0.9)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(99,102,241,0.1)', height:52 }}>
      <div className="flex items-center gap-3">
        {isFocus && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.4)' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-bold text-red-400">FOCUS SHIELD ACTIVE</span>
          </div>
        )}
        <span className="text-xs text-slate-500">{filterOn ? MODE_DESCS[currentMode] : 'Filter off — showing all notifications'}</span>
      </div>

      <div className="flex items-center gap-3">
        {stats?.noise_pct > 50 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background:'rgba(99,102,241,0.1)', border:'1px solid rgba(99,102,241,0.2)' }}>
            <Shield size={11} className="text-indigo-400" />
            <span className="text-[11px] text-indigo-300 font-medium">{Math.round(stats.noise_pct)}% noise removed</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background: isConnected ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', border: isConnected ? '1px solid rgba(16,185,129,0.25)' : '1px solid rgba(239,68,68,0.25)' }}>
          <div className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
          <span className={`text-[11px] font-medium ${isConnected ? 'text-emerald-400' : 'text-red-400'}`}>{isConnected ? 'Live' : 'Offline'}</span>
        </div>
      </div>
    </header>
  )
}
