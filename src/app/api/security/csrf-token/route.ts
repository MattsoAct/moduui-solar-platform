import { NextRequest, NextResponse } from 'next/server'
import { CSRFTokenManager } from '@/lib/advancedSecurity'
import { createSecureResponse } from '@/lib/securityHeaders'

export async function GET(request: NextRequest) {
  try {
    const sessionId = request.cookies.get('session-id')?.value

    if (!sessionId) {
      return createSecureResponse(
        JSON.stringify({ error: 'No session found' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const csrfToken = CSRFTokenManager.generateToken(sessionId)

    return createSecureResponse(
      JSON.stringify({
        success: true,
        csrfToken,
        expiresIn: 3600 // 1 hour
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('CSRF token generation error:', error)
    return createSecureResponse(
      JSON.stringify({ error: 'Failed to generate CSRF token' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}