'use strict'

import('dotenv').config()

import Fastify from ('fastify')

async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'warn' : 'info',
      transport: {
        target: 'pino-pretty',
        options: { colorize: true },
      },
    },
  })

  await app.register(require('./plugins/cors'))
  await app.register(require('./plugins/jwt'))
  await app.register(require('./plugins/swagger'))
  await app.register(require('./plugins/websocket'))

  await app.register(require('./routes/auth'), { prefix: '/api/auth' })
  await app.register(require('./routes/occurrences'), { prefix: '/api/occurrences' })
  await app.register(require('./routes/categories'), { prefix: '/api/categories' })
  await app.register(require('./routes/users'), { prefix: '/api/users' })
  await app.register(require('./routes/ws'), { prefix: '/ws' })


  app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))

  return app
}

async function start() {
  const app = await buildApp()
  const port = Number(process.env.PORT) || 3333
  const host = process.env.HOST || '0.0.0.0'

  try {
    await app.listen({ port, host })
    console.log(`🚀 API rodando em http://${host}:${port}`)
    console.log(`📖 Swagger: http://${host}:${port}/docs`)
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
