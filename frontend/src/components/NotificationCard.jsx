import { useState } from 'react'
import { useApp } from '../App'
import toast from 'react-hot-toast'
import { Check, Clock, Ban, ChevronDown, ChevronUp, MessageCircle, Mail, Camera, Linkedin, ShoppingBag, CreditCard, Newspaper, Youtube } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const SOURCE_CONFIG = {
  WhatsApp:  { color:'#25D366', bg:'rgba(37,211,102,0.15)',  icon: MessageCircle },
  Gmail:     { color:'#EA4335', bg:'rgba(234,67,53,0.15)',   icon: Mail },
  Instagram: { color:'#E1306C', bg:'rgba(225,48,108,0.15)', icon: Camera },
  LinkedIn:  { color:'#0A66C2', bg:'rgba(10,102,194,0.15)', icon: Linkedin },
  Zomato:    { color:'#E23744', bg:'rgba(226,55,68,0.15)',   icon: ShoppingBag },
  Paytm:     { color:'#00BAF2', bg:'rgba(0,186,242,0.15)',   icon: CreditCard },
  News:      { color:'#FF6B00', bg:'rgba(255,107,0,0.15)',   icon: Newspaper },
  YouTube:   { color:'#FF0000', bg:'rgba(255,0,0,0.15)',     icon: Youtube },
}

const SCORE_BAR_COLOR = (score) => {
  if (score >= 88) return '#ef4444'
  if (score >= 70) return '#f97316'
  if (score >= 40) return '#eab308'
  if (score >= 10) return '#64748b'
  return '#334155'
}

export default function NotificationCard({ notif, showAll = false }) {
  const { submitFeedback } = useApp()
  const [expanded, setExpanded] = useState(false)
  const [gone, setGone] = useState(false)
  const [localFeedback, setLocalFeedback] = useState(notif.user_feedback || null)

  const src = SOURCE_CONFIG[notif.source] || SOURCE_CONFIG.Gmail
  const Icon = src.icon
  const isBlocked = notif.status === 'blocked'

  const timeAgo = (() => {
    try { return formatDistanceToNow(new Date(notif.timestamp), { addSuffix: true }) }
    catch { return 'just now' }
  })()

  const handleFeedback = async (action) => {
    try {
      const res = await submitFeedback(notif.id, action)
      setLocalFeedback(action)
      if (action === 'blocked') {
        toast.error(res.message || `${notif.sender} blocked`, { icon:'🚫' })
        setTimeout(() => setGone(true), 300)
      } else if (action === 'approved') {
        toast.success(res.message || 'Approved', { icon:'✓' })
      } else {
        toast(`Snoozed for 1 hour`, { icon:'⏰' })
        setTimeout(() => setGone(true), 300)
      }
    } catch {
      toast.error('Action failed — is the backend running?')
    }
  }

  if (gone) return null

  return (
    <div className={`rounded-xl border transition-all duration-200 overflow-hidden animate-slide-down ${
      isBlocked && !showAll ? 'opacity-30 border-dashed' : 'border-opacity-100'
    }`} style={{
      background: isBlocked && !showAll ? 'rgba(15,23,42,0.3)' : 'rgba(15,23,42,0.8)',
      borderColor: isBlocked ? 'rgba(100,116,139,0.2)' : 'rgba(99,102,241,0.15)',
    }}>
      {/* Urgency bar */}
      <div className="h-0.5 w-full" style={{ background:'rgba(30,41,59,0.5)' }}>
        <div className="h-full transition-all duration-700 rounded-full" style={{ width:`${notif.urgency_score}%`, background: SCORE_BAR_COLOR(notif.urgency_score) }} />
      </div>

      <div className="p-3">
        <div className="flex items-start gap-3">
          {/* Source icon */}
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: src.bg, border:`1px solid ${src.color}30` }}>
            <Icon size={14} color={src.color} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className="text-[11px] font-semibold" style={{ color: src.color }}>{notif.source}</span>
              <span className={`badge badge-${notif.urgency_label}`}>
                {notif.urgency_label} · {Math.round(notif.urgency_score)}
              </span>
              {isBlocked && <span className="badge badge-low">filtered</span>}
              {localFeedback && <span className="badge" style={{ background:'rgba(16,185,129,0.1)', color:'#34d399', border:'1px solid rgba(16,185,129,0.2)' }}>{localFeedback}</span>}
            </div>

            <div className="text-sm font-semibold text-white leading-snug truncate">{notif.title}</div>
            <div className="text-[11px] text-slate-500 truncate mt-0.5">{notif.sender} · {notif.body}</div>

            {/* Reason chip */}
            <div className="mt-1.5">
              <span className="text-[10px] px-2 py-0.5 rounded-md font-medium" style={{ background: isBlocked ? 'rgba(239,68,68,0.08)' : 'rgba(99,102,241,0.1)', color: isBlocked ? '#f87171' : '#818cf8' }}>
                {notif.reason}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[10px] text-slate-600 font-mono">{timeAgo}</span>
            <button onClick={() => setExpanded(e=>!e)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-600 hover:text-slate-300 transition-colors">
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>

        {/* Expanded actions */}
        {expanded && (
          <div className="mt-3 pt-3 flex items-center gap-2" style={{ borderTop:'1px solid rgba(148,163,184,0.08)' }}>
            {localFeedback ? (
              <span className="text-xs text-slate-500 italic">Feedback: {localFeedback}</span>
            ) : (
              <>
                <button onClick={() => handleFeedback('approved')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105" style={{ background:'rgba(16,185,129,0.12)', color:'#34d399', border:'1px solid rgba(16,185,129,0.2)' }}>
                  <Check size={11} /> Approve
                </button>
                <button onClick={() => handleFeedback('snoozed')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105" style={{ background:'rgba(245,158,11,0.12)', color:'#fbbf24', border:'1px solid rgba(245,158,11,0.2)' }}>
                  <Clock size={11} /> Snooze 1h
                </button>
                <button onClick={() => handleFeedback('blocked')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105" style={{ background:'rgba(239,68,68,0.12)', color:'#f87171', border:'1px solid rgba(239,68,68,0.2)' }}>
                  <Ban size={11} /> Block sender
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
