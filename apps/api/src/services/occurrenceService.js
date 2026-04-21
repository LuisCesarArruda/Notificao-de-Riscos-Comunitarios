'use strict'

import { $queryRaw, occurrence as _occurrence, confirmation } from '../utils/prisma'
import { broadcastNearby } from './wsManager'

const DEFAULT_EXPIRE_HOURS = 24

async function listNearby({ lat, lng, radiusMeters = 2000, categorySlug, status = 'ACTIVE' }) {

  const rows = await $queryRaw`
    SELECT
      o.id,
      o.title,
      o.description,
      o.status,
      o.lat,
      o.lng,
      o.created_at AS "createdAt",
      o.expires_at AS "expiresAt",
      c.slug        AS "categorySlug",
      c.label       AS "categoryLabel",
      c.color       AS "categoryColor",
      c.icon        AS "categoryIcon",
      u.name        AS "authorName",
      (SELECT COUNT(*) FROM confirmations cf
          WHERE cf.occurrence_id = o.id AND cf.vote = 'CONFIRM') AS confirmations,
      (SELECT COUNT(*) FROM confirmations cf
          WHERE cf.occurrence_id = o.id AND cf.vote = 'CONTEST')  AS contests,
      ST_Distance(
        ST_SetSRID(ST_MakePoint(o.lng, o.lat), 4326)::geography,
        ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography
      ) AS distance_meters
    FROM occurrences o
    JOIN categories c ON c.id = o.category_id
    JOIN users u      ON u.id = o.author_id
    WHERE
      o.status = ${status}::"OccurrenceStatus"
      AND ST_DWithin(
            ST_SetSRID(ST_MakePoint(o.lng, o.lat), 4326)::geography,
            ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
            ${radiusMeters}
          )
      ${categorySlug ? $queryRaw`AND c.slug = ${categorySlug}` : $queryRaw``}
    ORDER BY distance_meters ASC
    LIMIT 100
  `
  return rows
}

async function findById(id) {
  return _occurrence.findUnique({
    where: { id },
    include: {
      category: true,
      author: { select: { id: true, name: true } },
      confirmations: true,
    },
  })
}

async function create({ title, description, lat, lng, categoryId, authorId }) {
  const expiresAt = new Date(Date.now() + DEFAULT_EXPIRE_HOURS * 3_600_000)

  const occurrence = await _occurrence.create({
    data: {
      title,
      description,
      lat,
      lng,
      categoryId,
      authorId,
      status: 'PENDING',
      expiresAt,
    },
    include: {
      category: true,
      author: { select: { id: true, name: true } },
    },
  })

  return occurrence
}

async function approve(id) {
  const occurrence = await _occurrence.update({
    where: { id },
    data: { status: 'ACTIVE' },
    include: {
      category: true,
      author: { select: { id: true, name: true } },
    },
  })

  broadcastNearby(occurrence)

  return occurrence
}

async function reject(id) {
  return _occurrence.update({
    where: { id },
    data: { status: 'REJECTED' },
  })
}

async function vote({ occurrenceId, userId, vote }) {
  return confirmation.upsert({
    where: { occurrenceId_userId: { occurrenceId, userId } },
    update: { vote },
    create: { occurrenceId, userId, vote },
  })
}

async function expireOld() {
  const result = await _occurrence.updateMany({
    where: {
      status: 'ACTIVE',
      expiresAt: { lt: new Date() },
    },
    data: { status: 'EXPIRED' },
  })
  return result.count
}

export default { listNearby, findById, create, approve, reject, vote, expireOld }
