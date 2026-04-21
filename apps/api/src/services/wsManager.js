'use strict'

const sessions = new Map()

function addSession(userId, socket, lat, lng, radius = 2000) {
  sessions.set(userId, { socket, lat, lng, radius })
}

function removeSession(userId) {
  sessions.delete(userId)
}

function updatePosition(userId, lat, lng) {
  const s = sessions.get(userId)
  if (s) sessions.set(userId, { ...s, lat, lng })
}

function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function broadcastNearby(occurrence) {
  const payload = JSON.stringify({ type: 'NEW_OCCURRENCE', data: occurrence })

  for (const [userId, session] of sessions.entries()) {
    if (!session.lat || !session.lng) continue
    if (userId === occurrence.authorId) continue

    const dist = haversine(
      session.lat,
      session.lng,
      occurrence.lat,
      occurrence.lng
    )

    if (dist <= session.radius) {
      try {
        session.socket.send(payload)
      } catch {
        sessions.delete(userId)
      }
    }
  }
}

export default { addSession, removeSession, updatePosition, broadcastNearby }
