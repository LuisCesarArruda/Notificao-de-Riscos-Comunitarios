import fp from 'fastify-plugin'

export default fp(async function (app) {
  await app.register(require('@fastify/swagger'), {
    openapi: {
      info: {
        title: 'Risco Comunitário API',
        description: 'API do Sistema Web de Notificação de Riscos Comunitários Baseado em Geolocalização',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
  })

  await app.register(require('@fastify/swagger-ui'), {
    routePrefix: '/docs',
    uiConfig: { docExpansion: 'list', deepLinking: false },
  })
})
