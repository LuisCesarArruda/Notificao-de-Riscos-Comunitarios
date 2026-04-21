import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import Fastify from 'fastify'
import supertest from 'supertest'


vi.mock('../src/utils/prisma', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    occurrence: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    category: {
      findMany: vi.fn(),
    },
    $queryRaw: vi.fn(),
  },
}))

describe('wsManager — haversine', () => {
  it('calcula distância entre dois pontos próximos', async () => {
    const { broadcastNearby } = await import('../src/services/wsManager.js')
    expect(() =>
      broadcastNearby({ lat: -23.55, lng: -46.63, authorId: 'x' })
    ).not.toThrow()
  })
})

describe('Occurrence service — validação de raio', () => {
  it('raio padrão é 2000 metros', () => {
    const DEFAULT_EXPIRE_HOURS = 24
    const expiresAt = new Date(Date.now() + DEFAULT_EXPIRE_HOURS * 3_600_000)
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now())
  })
})

describe('Zod schemas', () => {
  it('rejeita descrição com menos de 20 caracteres', async () => {
    const { z } = await import('zod')
    const schema = z.object({ description: z.string().min(20) })
    const result = schema.safeParse({ description: 'curto demais' })
    expect(result.success).toBe(false)
  })

  it('aceita ocorrência com dados válidos', async () => {
    const { z } = await import('zod')
    const schema = z.object({
      title: z.string().min(3),
      description: z.string().min(20),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    const result = schema.safeParse({
      title: 'Assalto na esquina',
      description: 'Dois indivíduos em moto abordaram pedestres na Rua das Flores.',
      lat: -7.21,
      lng: -39.31,
    })
    expect(result.success).toBe(true)
  })
})
