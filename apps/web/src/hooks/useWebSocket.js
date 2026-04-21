import { useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import { useNotificationStore } from '../store/notificationStore'

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3333/ws'


export function useWebSocket(userPosition) {
  const { accessToken } = useAuthStore()
  const addNotification = useNotificationStore(s => s.add)
  const socketRef = useRef(null)
  const reconnectTimer = useRef(null)

  useEffect(() => {
    if (!accessToken) return

    function connect() {
      const ws = new WebSocket(WS_URL)
      socketRef.current = ws

      ws.onopen = () => {

        ws.send(JSON.stringify({
          type: 'AUTH',
          token: accessToken,
          lat: userPosition?.lat,
          lng: userPosition?.lng,
          radius: 2000,
        }))
      }

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'NEW_OCCURRENCE') {
            addNotification(msg.data)

            if (Notification.permission === 'granted') {
              new Notification(`⚠️ ${msg.data.title}`, {
                body: msg.data.description?.slice(0, 80),
                icon: '/icon.png',
              })
            }
          }
        } catch { }
      }

      ws.onclose = () => {

        reconnectTimer.current = setTimeout(connect, 5000)
      }
    }

    connect()

    return () => {
      clearTimeout(reconnectTimer.current)
      socketRef.current?.close()
    }
  }, [accessToken])


  useEffect(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN && userPosition) {
      socketRef.current.send(JSON.stringify({
        type: 'POSITION',
        lat: userPosition.lat,
        lng: userPosition.lng,
      }))
    }
  }, [userPosition])

  return socketRef
}
