import { useState, useEffect } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useApp } from '../App'

const SOURCE_COLORS = { Gmail:'#ea4335', WhatsApp:'#25d366', Instagram:'#e1306c', LinkedIn:'#0a66c2', Zomato:'#e23744', Paytm:'#00baf2', News:'#ff6b00', YouTube:'#ff0000' }
const LABEL_COLORS = { critical:'#ef4444', high:'#f97316', medium:'#eab308', low:'#64748b', spam:'#334155' }

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-xs" style={{ background:'rgba(15,23,42,0.95)', border:'1px solid rgba(99,102,241,0.25)' }}>
      <div className="text-slate-400 mb-1">{label}</div>
      {payload.map(p => <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</div>)}
    </div>
  )
}

export default function StatsPanel() {
  const { stats, API } = useApp()
  const [timeline, setTimeline] = useState([])

  useEffect(() => {
    const load = () => fetch(`${API}/api/stats/timeline`).then(r=>r.json()).then(setTimeline).catch(()=>{})
    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [API])

  const sourceData = stats?.by_source
    ? Object.entries(stats.by_source).map(([src, d]) => ({ source:src, total:d.total, delivered:d.delivered, blocked:d.blocked, pct:d.allowed_pct, fill:SOURCE_COLORS[src]||'#6366f1' })).sort((a,b)=>b.total-a.total)
    : []

  const labelData = stats?.by_label
    ? Object.entries(stats.by_label).map(([label, count]) => ({ label, count, fill:LABEL_COLORS[label]||'#6366f1' }))
    : []

  const otpCount = (stats?.by_label?.critical || 0)
  const spamCount = (stats?.by_label?.spam || 0)
  const timelineData = timeline.slice(-8)

  return (
    <div className="space-y-3">
      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label:'OTPs detected', value:otpCount, color:'#ef4444', bg:'rgba(239,68,68,0.1)' },
          { label:'Spam blocked', value:spamCount, color:'#64748b', bg:'rgba(100,116,139,0.1)' },
          { label:'Delivered', value:stats?.delivered||0, color:'#10b981', bg:'rgba(16,185,129,0.1)' },
          { label:'Filtered', value:stats?.filtered||0, color:'#6366f1', bg:'rgba(99,102,241,0.1)' },
        ].map(item => (
          <div key={item.label} className="rounded-xl p-3" style={{ background:item.bg, border:`1px solid ${item.color}25` }}>
            <div className="text-lg font-bold" style={{ color:item.color }}>{item.value}</div>
            <div className="text-[10px] text-slate-500">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Source breakdown */}
      <div className="glass-light p-3">
        <div className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Source breakdown</div>
        <div className="space-y-2">
          {sourceData.map(s => (
            <div key={s.source}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background:s.fill }} />
                  <span className="text-xs font-medium text-slate-300">{s.source}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500">{s.total} total</span>
                  <span className="text-[10px] font-bold" style={{ color: s.pct > 50 ? '#10b981' : '#f87171' }}>{Math.round(s.pct)}% allowed</span>
                </div>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(30,41,59,0.8)' }}>
                <div className="h-full rounded-full transition-all duration-700" style={{ width:`${s.pct}%`, background:s.fill }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity chart */}
      <div className="glass-light p-3">
        <div className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Hourly activity</div>
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={timelineData} margin={{ top:4, right:4, left:-28, bottom:0 }}>
            <defs>
              <linearGradient id="gDelivered" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gBlocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="rgba(148,163,184,0.06)" />
            <XAxis dataKey="hour" tick={{ fontSize:9, fill:'#475569' }} />
            <YAxis tick={{ fontSize:9, fill:'#475569' }} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="delivered" stroke="#6366f1" fill="url(#gDelivered)" strokeWidth={2} name="Delivered" />
            <Area type="monotone" dataKey="blocked" stroke="#ef4444" fill="url(#gBlocked)" strokeWidth={1.5} name="Filtered" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Label distribution */}
      <div className="glass-light p-3">
        <div className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Urgency distribution</div>
        <ResponsiveContainer width="100%" height={80}>
          <BarChart data={labelData} margin={{ top:4, right:4, left:-28, bottom:0 }}>
            <XAxis dataKey="label" tick={{ fontSize:9, fill:'#475569' }} />
            <YAxis tick={{ fontSize:9, fill:'#475569' }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[4,4,0,0]} name="Count">
              {labelData.map(d => <cell key={d.label} fill={d.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
