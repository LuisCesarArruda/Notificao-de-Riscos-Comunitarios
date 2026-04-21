'use strict'

import { category } from '../utils/prisma'

export default async function categoryRoutes(app) {
  app.get('/', {
    schema: {
      tags: ['Categories'],
      summary: 'Lista todas as categorias',
    },
  }, async () => {
    return category.findMany({ orderBy: { label: 'asc' } })
  })
}
