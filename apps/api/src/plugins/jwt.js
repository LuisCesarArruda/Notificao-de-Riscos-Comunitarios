import fp from 'fastify-plugin'
import fjwt from '@fastify/jwt'

export default fp(async function (app) {
  await app.register(fjwt, {
    secret: process.env.JWT_SECRET || 'dev-secret-change-me',
    sign: { expiresIn: '1h' },
  })

  // Decorator para autenticação nas rotas protegidas
  app.decorate('authenticate', async function (request, reply) {
    try {
      await request.jwtVerify()
    } catch (err) {
      reply.status(401).send({ error: 'Token inválido ou expirado.' })
    }
  })
})
