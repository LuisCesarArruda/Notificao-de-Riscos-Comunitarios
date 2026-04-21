'use strict'

import { z } from 'zod'
import { listNearby, findById, create, approve, reject, vote as _vote } from '../services/occurrenceService'

const createSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(20).max(1000),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  categoryId: z.string().uuid(),
})

export default async function occurrenceRoutes(app) {


  app.get('/', {
    schema: {
      tags: ['Occurrences'],
      summary: 'Lista ocorrências próximas (PostGIS ST_DWithin)',
      querystring: {
        type: 'object',
        required: ['lat', 'lng'],
        properties: {
          lat: { type: 'number' },
          lng: { type: 'number' },
          radius: { type: 'number', default: 2000 },
          category: { type: 'string' },
          status: { type: 'string', default: 'ACTIVE' },
        },
      },
    },
  }, async (request) => {
    const { lat, lng, radius, category, status } = request.query
    return listNearby({ lat, lng, radiusMeters: radius, categorySlug: category, status })
  })


  app.get('/:id', {
    schema: {
      tags: ['Occurrences'],
      summary: 'Detalhe de uma ocorrência',
      params: { type: 'object', properties: { id: { type: 'string' } } },
    },
  }, async (request, reply) => {
    const occ = await findById(request.params.id)
    if (!occ) return reply.status(404).send({ error: 'Ocorrência não encontrada.' })
    return occ
  })


  app.post('/', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Occurrences'],
      summary: 'Registra nova ocorrência',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['title', 'description', 'lat', 'lng', 'categoryId'],
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          lat: { type: 'number' },
          lng: { type: 'number' },
          categoryId: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const body = createSchema.parse(request.body)
    const occurrence = await create({ ...body, authorId: request.user.sub })
    return reply.status(201).send(occurrence)
  })


  app.patch('/:id/approve', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Occurrences'],
      summary: 'Aprova ocorrência pendente e dispara notificações WS',
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    const occ = await approve(request.params.id)
    return reply.send(occ)
  })


  app.patch('/:id/reject', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Occurrences'],
      summary: 'Rejeita ocorrência',
      security: [{ bearerAuth: [] }],
    },
  }, async (request) => {
    return reject(request.params.id)
  })


  app.post('/:id/vote', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Occurrences'],
      summary: 'Confirma ou contesta uma ocorrência',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['vote'],
        properties: {
          vote: { type: 'string', enum: ['CONFIRM', 'CONTEST'] },
        },
      },
    },
  }, async (request) => {
    return _vote({
      occurrenceId: request.params.id,
      userId: request.user.sub,
      vote: request.body.vote,
    })
  })
}
