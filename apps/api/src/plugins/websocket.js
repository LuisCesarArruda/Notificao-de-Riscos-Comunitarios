import fp from 'fastify-plugin'

export default fp(async function (app) {
  await app.register(require('@fastify/websocket'))
})
