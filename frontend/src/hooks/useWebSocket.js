import { useEffect, useRef, useState, useCallback } from 'react'

export function useWebSocket({ onNotification, onStats, onConnected }) {
  const ws = useRef(null)
  const [isConnected, setIsConnected] = useState(false)
  const reconnectTimer = useRef(null)
  const reconnectDelay = useRef(1000)

  const connect = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const url = `${protocol}//localhost:8000/ws/notifications`

    try {
      ws.current = new WebSocket(url)

      ws.current.onopen = () => {
        setIsConnected(true)
        reconnectDelay.current = 1000
      }

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          if (data.type === 'connected' && onConnected) {
            onConnected(data.stats)
          } else if (data.type === 'new_notification' && onNotification) {
            onNotification(data.notification)
          } else if (data.type === 'stats_update' && onStats) {
            onStats(data.stats)
          }
        } catch (e) {
          console.error('WS parse error:', e)
        }
      }

      ws.current.onclose = () => {
        setIsConnected(false)
        reconnectTimer.current = setTimeout(() => {
          reconnectDelay.current = Math.min(reconnectDelay.current * 1.5, 10000)
          connect()
        }, reconnectDelay.current)
      }

      ws.current.onerror = () => {
        ws.current?.close()
      }
    } catch (e) {
      console.error('WS connection error:', e)
    }
  }, [onNotification, onStats, onConnected])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      ws.current?.close()
    }
  }, [connect])

  return { isConnected }
}
