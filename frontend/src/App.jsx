import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Home from './pages/Home'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import Schedule from './pages/Schedule'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

const WS_URL = 'ws://localhost:8000/ws/notifications'
export const API = 'http://localhost:8000'

export default function App() {
  const [filterOn, setFilterOn] = useState(true)
  const [currentMode, setCurrentModeState] = useState('Work')
  const [stats, setStats] = useState({ total:0, delivered:0, filtered:0, noise_pct:0, by_source:{}, by_label:{}, time_saved_minutes:0 })
  const [notifications, setNotifications] = useState([])
  const [isConnected, setIsConnected] = useState(false)
  const [modeInfo, setModeInfo] = useState(null)
  const [schedule, setSchedule] = useState(() => {
    try { return JSON.parse(localStorage.getItem('notiq-schedule')) || getDefaultSchedule() }
    catch { return getDefaultSchedule() }
  })

  function getDefaultSchedule() {
    return {
      Work:    { from:'09:30', to:'18:00', enabled:true },
      Focus:   { from:'10:00', to:'12:00', enabled:false },
      Sleep:   { from:'23:00', to:'07:00', enabled:true },
      Commute: { from:'07:00', to:'09:30', enabled:true },
      Free:    { from:'20:00', to:'23:00', enabled:true },
    }
  }

  useEffect(() => {
    localStorage.setItem('notiq-schedule', JSON.stringify(schedule))
  }, [schedule])

  useEffect(() => {
    fetch(`${API}/api/notifications?limit=150`).then(r=>r.json()).then(setNotifications).catch(()=>{})
    fetch(`${API}/api/stats/summary`).then(r=>r.json()).then(setStats).catch(()=>{})
    fetch(`${API}/api/context/mode`).then(r=>r.json()).then(m=>{ setModeInfo(m); setCurrentModeState(m.mode) }).catch(()=>{})
  }, [])

  useEffect(() => {
    let ws, retryTimer
    const connect = () => {
      try {
        ws = new WebSocket(WS_URL)
        ws.onopen = () => setIsConnected(true)
        ws.onclose = () => { setIsConnected(false); retryTimer = setTimeout(connect, 2000) }
        ws.onerror = () => ws.close()
        ws.onmessage = (e) => {
          try {
            const d = JSON.parse(e.data)
            if (d.type === 'connected') setStats(d.stats)
            else if (d.type === 'new_notification') setNotifications(prev => [d.notification, ...prev].slice(0, 300))
            else if (d.type === 'stats_update') setStats(d.stats)
          } catch {}
        }
      } catch {}
    }
    connect()
    return () => { clearTimeout(retryTimer); try{ ws?.close() }catch{} }
  }, [])

  useEffect(() => {
    const t = setInterval(() => {
      fetch(`${API}/api/stats/summary`).then(r=>r.json()).then(setStats).catch(()=>{})
    }, 10000)
    return () => clearInterval(t)
  }, [])

  const setCurrentMode = useCallback(async (mode) => {
    try {
      await fetch(`${API}/api/context/mode`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({mode}) })
      setCurrentModeState(mode)
      const info = await fetch(`${API}/api/context/mode`).then(r=>r.json())
      setModeInfo(info)
    } catch {}
  }, [])

  const submitFeedback = useCallback(async (id, action) => {
    const res = await fetch(`${API}/api/notifications/${id}/feedback`, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action})
    })
    const data = await res.json()
    setNotifications(prev => prev.map(n => n.id===id ? {...n, user_feedback:action} : n))
    fetch(`${API}/api/stats/summary`).then(r=>r.json()).then(setStats).catch(()=>{})
    return data
  }, [])

  const ctx = { filterOn, setFilterOn, currentMode, setCurrentMode, stats, notifications, setNotifications, isConnected, modeInfo, schedule, setSchedule, submitFeedback, API }
  const isFocusShield = currentMode === 'Focus' && filterOn

  return (
    <AppContext.Provider value={ctx}>
      <BrowserRouter>
        <div className={`flex h-screen overflow-hidden transition-all duration-500 ${isFocusShield ? 'focus-shield-border' : ''}`} style={{background:'#020617'}}>
          <Sidebar />
          <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </main>
          </div>
        </div>
        <Toaster position="bottom-right" toastOptions={{ duration:3500, style:{ background:'#1e293b', color:'#f1f5f9', border:'1px solid rgba(99,102,241,0.3)', borderRadius:'12px', fontSize:'13px' } }} />
      </BrowserRouter>
    </AppContext.Provider>
  )
}
