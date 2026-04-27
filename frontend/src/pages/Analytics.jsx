import { useState, useEffect } from 'react'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useApp } from '../App'

const SOURCE_COLORS = { Gmail:'#ea4335', WhatsApp:'#25d366', Instagram:'#e1306c', LinkedIn:'#0a66c2', Zomato:'#e23744', Paytm:'#00baf2', News:'#ff6b00', YouTube:'#ff0000' }
const LABEL_COLORS = { critical:'#ef4444', high:'#f97316', medium:'#eab308', low:'#64748b', spam:'#334155' }

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl p-2.5 text-xs" style={{ background:'rgba(2,6,23,0.95)', border:'1px solid rgba(99,102,241,0.3)' }}>
      <div className="text-slate-400 mb-1 font-medium">{label}</div>
      {payload.map(p => <div key={p.name} style={{ color:p.color||p.fill }}>{p.name}: <strong>{p.value}</strong></div>)}
    </div>
  )
}

function ChartBox({ title, sub, children }) {
  return (
    <div className="glass-card p-5">
      <div className="mb-4">
        <div className="text-sm font-semibold text-white">{title}</div>
        {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
      </div>
      {children}
    </div>
  )
}

function InsightChip({ label, value, color }) {
  return (
    <div className="rounded-xl px-4 py-3 flex items-center justify-between" style={{ background:`${color}10`, border:`1px solid ${color}25` }}>
      <span className="text-xs text-slate-400">{label}</span>
      <span className="text-xs font-bold" style={{ color }}>{value}</span>
    </div>
  )
}

export default function Analytics() {
  const { stats: ctxStats, API } = useApp()
  const [stats, setStats] = useState(null)
  const [timeline, setTimeline] = useState([])

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/stats/summary`).then(r=>r.json()),
      fetch(`${API}/api/stats/timeline`).then(r=>r.json()),
    ]).then(([s,t]) => { setStats(s); setTimeline(t) }).catch(()=>{})
    const t = setInterval(() => {
      fetch(`${API}/api/stats/summary`).then(r=>r.json()).then(setStats).catch(()=>{})
      fetch(`${API}/api/stats/timeline`).then(r=>r.json()).then(setTimeline).catch(()=>{})
    }, 15000)
    return () => clearInterval(t)
  }, [API])

  const s = stats || ctxStats || {}
  const sourceData = s.by_source ? Object.entries(s.by_source).map(([src,d])=>({ name:src, total:d.total, delivered:d.delivered, blocked:d.blocked, pct:d.allowed_pct })).sort((a,b)=>b.total-a.total) : []
  const pieData = sourceData.map(d => ({ name:d.name, value:d.total }))
  const labelData = s.by_label ? Object.entries(s.by_label).map(([label,count])=>({ label:label[0].toUpperCase()+label.slice(1), count, fill:LABEL_COLORS[label]||'#6366f1' })) : []
  const timeData = timeline.slice(-12).map(t=>({ hour:t.hour, Delivered:t.delivered, Filtered:t.blocked }))

  const topBlocked = sourceData.reduce((a,b) => (!a||b.blocked>a.blocked ? b : a), null)
  const peakHour = [...timeline].sort((a,b)=>b.total-a.total)[0]

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-slate-500 mt-0.5">Deep dive into your notification patterns</p>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-3 gap-3">
        <InsightChip label="Most disruptive app" value={topBlocked ? `${topBlocked.name} (${Math.round(100-topBlocked.pct)}% blocked)` : '—'} color="#ef4444" />
        <InsightChip label="Peak noise hour" value={peakHour ? `${peakHour.hour} · ${peakHour.total} notifications` : '—'} color="#f59e0b" />
        <InsightChip label="Overall efficiency" value={`${s.noise_pct||0}% noise eliminated`} color="#10b981" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ChartBox title="Notification flow (last 12h)" sub="Delivered vs filtered over time">
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={timeData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="hour" tick={{ fontSize:9, fill:'#475569' }} />
              <YAxis tick={{ fontSize:9, fill:'#475569' }} />
              <Tooltip content={<Tip />} />
              <Legend wrapperStyle={{ fontSize:11, color:'#94a3b8' }} />
              <Line type="monotone" dataKey="Delivered" stroke="#6366f1" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="Filtered" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Breakdown by source" sub="Total notifications per app">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {pieData.map(e => <Cell key={e.name} fill={SOURCE_COLORS[e.name]||'#6366f1'} />)}
              </Pie>
              <Tooltip content={<Tip />} />
              <Legend wrapperStyle={{ fontSize:10, color:'#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Urgency distribution" sub="How the ML model classifies your notifications">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={labelData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="label" tick={{ fontSize:9, fill:'#475569' }} />
              <YAxis tick={{ fontSize:9, fill:'#475569' }} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="count" name="Count" radius={[4,4,0,0]}>
                {labelData.map(d => <Cell key={d.label} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Filter rate by source" sub="% of notifications allowed through per app">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={sourceData} layout="vertical" margin={{ top:4, right:20, left:50, bottom:0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(148,163,184,0.06)" />
              <XAxis type="number" domain={[0,100]} tick={{ fontSize:9, fill:'#475569' }} unit="%" />
              <YAxis dataKey="name" type="category" tick={{ fontSize:9, fill:'#475569' }} width={62} />
              <Tooltip content={<Tip />} formatter={v=>[`${Math.round(v)}%`,'Allowed']} />
              <Bar dataKey="pct" radius={[0,4,4,0]} name="Allowed %">
                {sourceData.map(d => <Cell key={d.name} fill={SOURCE_COLORS[d.name]||'#6366f1'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>
    </div>
  )
}
