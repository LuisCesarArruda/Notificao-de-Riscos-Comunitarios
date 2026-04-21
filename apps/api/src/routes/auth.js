'use strict'

import { z } from 'zod'
import { register, login, me } from '../services/authService'

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  city: z.string().optional(),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export default async function authRoutes(app) {

  app.post('/register', {
    schema: {
      tags: ['Auth'],
      summary: 'Cadastro de novo usuário',
      body: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 6 },
          city: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const body = registerSchema.parse(request.body)
    try {
      const user = await register(body)
      return reply.status(201).send(user)
    } catch (err) {
      return reply.status(err.statusCode || 400).send({ error: err.message })
    }
  })


  app.post('/login', {
    schema: {
      tags: ['Auth'],
      summary: 'Login — retorna JWT',
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string' },
          password: { type: 'string' },
        },
      },
    },
  }, async (request, reply) => {
    const body = loginSchema.parse(request.body)
    try {
      const result = await login(body, app)
      return reply.send(result)
    } catch (err) {
      return reply.status(err.statusCode || 401).send({ error: err.message })
    }
  })


  app.get('/me', {
    onRequest: [app.authenticate],
    schema: {
      tags: ['Auth'],
      summary: 'Retorna dados do usuário autenticado',
      security: [{ bearerAuth: [] }],
    },
  }, async (request, reply) => {
    const user = await me(request.user.sub)
    if (!user) return reply.status(404).send({ error: 'Usuário não encontrado.' })
    return user
  })
}
