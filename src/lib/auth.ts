import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-key')
const JWT_REFRESH_SECRET = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret-key')

export interface JWTPayload {
  userId: string
  email: string
  iat?: number
  exp?: number
}

export interface AuthUser {
  id: string
  email: string
  phoneNumber: string
  isVerified: boolean
  member?: {
    id: string
    name: string
    memberNumber: string
    status: string
  } | null
}

// JWT 토큰 생성
export async function createAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(JWT_SECRET)
}

export async function createRefreshToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_REFRESH_SECRET)
}

// JWT 토큰 검증
export async function verifyAccessToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as JWTPayload
  } catch (error) {
    return null
  }
}

export async function verifyRefreshToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_REFRESH_SECRET)
    return payload as JWTPayload
  } catch (error) {
    return null
  }
}

// 비밀번호 해싱
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 12)
}

// 비밀번호 검증
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return await bcrypt.compare(password, hashedPassword)
}

// 사용자 인증 정보 가져오기
export async function getUserById(userId: string): Promise<AuthUser | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            memberNumber: true,
            status: true
          }
        }
      }
    })

    if (!user) return null

    return {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isVerified: user.isVerified,
      member: user.member
    }
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}

// 이메일로 사용자 찾기
export async function getUserByEmail(email: string): Promise<AuthUser | null> {
  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        member: {
          select: {
            id: true,
            name: true,
            memberNumber: true,
            status: true
          }
        }
      }
    })

    if (!user) return null

    return {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isVerified: user.isVerified,
      member: user.member
    }
  } catch (error) {
    console.error('Error fetching user by email:', error)
    return null
  }
}

// 세션 생성
export async function createSession(userId: string, token: string): Promise<void> {
  try {
    await prisma.userSession.create({
      data: {
        userId,
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    })
  } catch (error) {
    console.error('Error creating session:', error)
  }
}

// 세션 삭제
export async function deleteSession(token: string): Promise<void> {
  try {
    await prisma.userSession.delete({
      where: { token }
    })
  } catch (error) {
    console.error('Error deleting session:', error)
  }
}

// 만료된 세션 정리
export async function cleanupExpiredSessions(): Promise<void> {
  try {
    await prisma.userSession.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    })
  } catch (error) {
    console.error('Error cleaning up expired sessions:', error)
  }
}

// 인증 검증 함수 (기존 코드와의 호환성을 위해)
export async function verifyAuth(request: Request): Promise<AuthUser | null> {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '') ||
                  (request as any).cookies?.get('accessToken')?.value

    if (!token) return null

    const payload = await verifyAccessToken(token)
    if (!payload) return null

    return await getUserById(payload.userId)
  } catch (error) {
    return null
  }
}

// 토큰 검증 함수 (기존 코드와의 호환성을 위해)
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  return await verifyAccessToken(token)
}