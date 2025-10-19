import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword, createAccessToken, createRefreshToken, createSession } from '@/lib/auth'
import { LoginCredentials } from '@/types'
import { AuditLogger } from '@/lib/auditLogger'
import { InputSanitizer, createSecureResponse } from '@/lib/securityHeaders'
import { withRateLimit, authLimiter } from '@/lib/rateLimiter'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting check
    const rateLimitResult = await withRateLimit(request, authLimiter)
    if (!rateLimitResult.allowed) {
      await AuditLogger.logAuth('LOGIN_FAILED', undefined, request, {
        reason: 'Rate limit exceeded'
      })
      
      return createSecureResponse(
        JSON.stringify({
          success: false,
          error: {
            code: 'RATE_LIMIT_ERROR',
            message: 'Too many login attempts. Please try again later.'
          },
          timestamp: new Date()
        }),
        { 
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            ...rateLimitResult.headers
          }
        }
      )
    }

    const body: LoginCredentials = await request.json()
    
    let { email, password } = body
    
    if (!email || !password) {
      await AuditLogger.logAuth('LOGIN_FAILED', undefined, request, {
        reason: 'Missing credentials'
      })
      
      return createSecureResponse(
        JSON.stringify({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email and password are required'
          },
          timestamp: new Date()
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Sanitize input
    const sanitizedEmail = InputSanitizer.sanitizeEmail(email)
    if (!sanitizedEmail) {
      await AuditLogger.logAuth('LOGIN_FAILED', undefined, request, {
        reason: 'Invalid email format'
      })
      
      return createSecureResponse(
        JSON.stringify({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid email format'
          },
          timestamp: new Date()
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }
    
    email = sanitizedEmail

    // 사용자 찾기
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

    if (!user) {
      await AuditLogger.logAuth('LOGIN_FAILED', undefined, request, {
        email,
        reason: 'User not found'
      })
      
      return createSecureResponse(
        JSON.stringify({
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Invalid email or password'
          },
          timestamp: new Date()
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 비밀번호 검증
    const isValidPassword = await verifyPassword(password, user.passwordHash)
    
    if (!isValidPassword) {
      await AuditLogger.logAuth('LOGIN_FAILED', user.id, request, {
        email,
        reason: 'Invalid password'
      })
      
      return createSecureResponse(
        JSON.stringify({
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Invalid email or password'
          },
          timestamp: new Date()
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 계정 상태 확인
    if (!user.isActive) {
      await AuditLogger.logAuth('LOGIN_FAILED', user.id, request, {
        email,
        reason: 'Account deactivated'
      })
      
      return createSecureResponse(
        JSON.stringify({
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Account is deactivated'
          },
          timestamp: new Date()
        }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // JWT 토큰 생성
    const tokenPayload = {
      userId: user.id,
      email: user.email
    }

    const accessToken = await createAccessToken(tokenPayload)
    const refreshToken = await createRefreshToken(tokenPayload)

    // 세션 생성
    await createSession(user.id, refreshToken)

    // 마지막 로그인 시간 업데이트
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    })

    // 성공적인 로그인 로깅
    await AuditLogger.logAuth('LOGIN', user.id, request, {
      email
    })

    // 응답 데이터 준비
    const userData = {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isVerified: user.isVerified,
      member: user.member
    }

    // 쿠키에 토큰 설정
    const response = createSecureResponse(
      JSON.stringify({
        success: true,
        data: userData,
        message: 'Login successful',
        timestamp: new Date()
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

    // HTTP-only 쿠키로 토큰 설정
    response.cookies.set('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 // 1 hour
    })

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    })

    return response

  } catch (error) {
    console.error('Error logging in user:', error)
    
    await AuditLogger.logAuth('LOGIN_FAILED', undefined, request, {
      reason: 'System error',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
    
    return createSecureResponse(
      JSON.stringify({
        success: false,
        error: {
          code: 'SYSTEM_ERROR',
          message: 'Failed to login',
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}