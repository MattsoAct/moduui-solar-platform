import { NextRequest, NextResponse } from 'next/server'
import { SessionManager } from '@/lib/advancedSecurity'
import { verifyToken } from '@/lib/auth'
import { createSecureResponse } from '@/lib/securityHeaders'
import { auditSecurity } from '@/lib/auditLogger'

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json()
    const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    if (action === 'create') {
      const token = request.headers.get('authorization')?.replace('Bearer ', '')
      
      if (!token) {
        return createSecureResponse(
          JSON.stringify({ error: 'No authentication token provided' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      }

      const payload = await verifyToken(token)
      if (!payload) {
        return createSecureResponse(
          JSON.stringify({ error: 'Invalid authentication token' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      }

      const sessionId = SessionManager.createSession(payload.userId, clientIp, userAgent)

      const response = createSecureResponse(
        JSON.stringify({
          success: true,
          sessionId,
          expiresIn: 24 * 60 * 60 // 24 hours
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )

      // Set secure session cookie
      response.cookies.set('session-id', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      })

      return response

    } else if (action === 'destroy') {
      const sessionId = request.cookies.get('session-id')?.value

      if (sessionId) {
        SessionManager.destroySession(sessionId)
      }

      const response = createSecureResponse(
        JSON.stringify({ success: true }),
        { headers: { 'Content-Type': 'application/json' } }
      )

      // Clear session cookie
      response.cookies.delete('session-id')

      return response

    } else {
      return createSecureResponse(
        JSON.stringify({ error: 'Invalid action' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

  } catch (error) {
    console.error('Session management error:', error)
    await auditSecurity.logSessionAnomaly(
      'EXPIRED_SESSION',
      'unknown',
      { error: error instanceof Error ? error.message : 'Unknown error' },
      request
    )

    return createSecureResponse(
      JSON.stringify({ error: 'Session management failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get('session-id')?.value
    const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
    const userAgent = request.headers.get('user-agent') || 'unknown'

    if (!sessionId) {
      return createSecureResponse(
        JSON.stringify({ valid: false, error: 'No session found' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const userId = SessionManager.validateSession(sessionId, clientIp, userAgent)

    if (!userId) {
      return createSecureResponse(
        JSON.stringify({ valid: false, error: 'Invalid or expired session' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    return createSecureResponse(
      JSON.stringify({
        valid: true,
        userId,
        sessionId
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Session validation error:', error)
    return createSecureResponse(
      JSON.stringify({ valid: false, error: 'Session validation failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}