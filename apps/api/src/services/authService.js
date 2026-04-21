'use strict'

import { hash, compare } from 'bcryptjs'
import { user as _user } from '../utils/prisma'

async function register({ name, email, password, city }) {
  const exists = await _user.findUnique({ where: { email } })
  if (exists) throw Object.assign(new Error('E-mail já cadastrado.'), { statusCode: 409 })

  const passwordHash = await hash(password, 10)
  const user = await _user.create({
    data: { name, email, passwordHash, city },
    select: { id: true, name: true, email: true, city: true, createdAt: true },
  })
  return user
}

async function login({ email, password }, app) {
  const user = await _user.findUnique({ where: { email } })
  if (!user) throw Object.assign(new Error('Credenciais inválidas.'), { statusCode: 401 })

  const valid = await compare(password, user.passwordHash)
  if (!valid) throw Object.assign(new Error('Credenciais inválidas.'), { statusCode: 401 })

  const payload = { sub: user.id, email: user.email, name: user.name }
  const accessToken = app.jwt.sign(payload, { expiresIn: '1h' })
  const refreshToken = app.jwt.sign({ sub: user.id }, {
    secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
    expiresIn: '7d',
  })

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, name: user.name, email: user.email, city: user.city },
  }
}

async function me(userId) {
  return _user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, city: true, notifyRadius: true, createdAt: true },
  })
}

export default { register, login, me }
