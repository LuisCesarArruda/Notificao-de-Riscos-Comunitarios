'use strict'

import { addSession, removeSession, updatePosition } from '../services/wsManager'

export default async function wsRoutes(app) {
  app.get('/', { websocket: true }, (socket, request) => {
    let userId = null

    socket.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString())


        if (msg.type === 'AUTH') {
          try {
            const decoded = app.jwt.verify(msg.token)
            userId = decoded.sub
            addSession(userId, socket, msg.lat, msg.lng, msg.radius)
            socket.send(JSON.stringify({ type: 'AUTH_OK', userId }))
          } catch {
            socket.send(JSON.stringify({ type: 'AUTH_ERROR', message: 'Token inválido.' }))
          }
          return
        }


        if (msg.type === 'POSITION' && userId) {
          updatePosition(userId, msg.lat, msg.lng)
          return
        }
      } catch {

      }
    })

    socket.on('close', () => {
      if (userId) removeSession(userId)
    })
  })
}
