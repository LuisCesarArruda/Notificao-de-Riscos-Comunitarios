'use strict'

import { occurrence, user as _user } from '../utils/prisma'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  city: z.string().optional(),
  notifyRadius: z.number().int().min(500).max(10000).optional(),
})

export default async function userRoutes(app) {

  app.get('/me/occurrences', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Users'],
      summary: 'Histórico de ocorrências do usuário autenticado',
      security: [{ bearerAuth: [] }],
    },
  }, async (request) => {
    return occurrence.findMany({
      where: { authorId: request.user.sub },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    })
  })


  app.patch('/me', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Users'],
      summary: 'Atualiza perfil do usuário',
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    const data = updateSchema.parse(request.body)
    const user = await _user.update({
      where: { id: request.user.sub },
      data,
      select: { id: true, name: true, email: true, city: true, notifyRadius: true },
    })
    return user
  })
}
