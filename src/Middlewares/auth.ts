import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { config } from 'dotenv'
import AuthorModel from '../DB/Schema/AuthorSchema.js'
import { redis } from '../DB/redis.js'

config()

declare global {
  namespace Express {
    interface Request {
      authUserId?: string
    }
  }
}

const accessSecret: string = process.env.JWT_SECRET as string
const refreshSecret: string = process.env.REFRESH_JWT_SECRET as string

if (!accessSecret || !refreshSecret) {
  throw new Error('JWT_SECRET and REFRESH_JWT_SECRET must be configured')
}

export function clearAuthCookies(res: Response) {
  res.clearCookie('access_token')
  res.clearCookie('refresh_token')
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const accessToken = req.cookies?.access_token as string | undefined

  if (accessToken) {
    try {
      const payload = jwt.verify(accessToken, accessSecret) as jwt.JwtPayload
      if (typeof payload.sub === 'string') {
        req.authUserId = payload.sub
        next()
        return
      }
    } catch {}
  }

  refresh(req, res, next)
}

async function refresh(req: Request, res: Response, next: NextFunction) {
  const refreshToken = req.cookies?.refresh_token as string | undefined
  if (!refreshToken) {
    clearAuthCookies(res)
    res.redirect('/login')
    return
  }

  let payload: jwt.JwtPayload
  try {
    payload = jwt.verify(refreshToken, refreshSecret) as jwt.JwtPayload
  } catch {
    clearAuthCookies(res)
    res.redirect('/login')
    return
  }

  if (typeof payload.sub !== 'string' || typeof payload.jti !== 'string') {
    clearAuthCookies(res)
    res.redirect('/login')
    return
  }

  try {
    const sessionKey = `refresh:${payload.jti}`
    const cached = await redis.get(sessionKey)
    if (cached) {
      const session = JSON.parse(cached)
      if (session.userId !== payload.sub) {
        clearAuthCookies(res)
        await redis.del(sessionKey)
        res.redirect('/login')
        return
      }
    } else {
      const author = await AuthorModel.exists({ _id: payload.sub })
      if (!author) {
        clearAuthCookies(res)
        res.redirect('/login')
        return
      }
      await redis.set(sessionKey, JSON.stringify({ userId: payload.sub }), { EX: 10 * 24 * 60 * 60 })
    }

    const accessToken = jwt.sign({}, accessSecret, { subject: payload.sub, expiresIn: '5m' })
    res.cookie('access_token', accessToken, { httpOnly: true, sameSite: 'lax', maxAge: 5 * 60 * 1000 })
    req.authUserId = payload.sub
    next()
  } catch (error) {
    console.error(error)
    clearAuthCookies(res)
    res.redirect('/login')
  }
}
