import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken } from './lib/auth'
import { applySecurityHeaders, SecurityMonitor } from './lib/securityHeaders'
import { withRateLimit, apiLimiter, authLimiter } from './lib/rateLimiter'
import { AuditLogger } from './lib/auditLogger'

// 인증이 필요한 경로들
const protectedPaths = [
  '/dashboard',
  '/profile',
  '/investments',
  '/documents'
]

// 인증된 사용자가 접근하면 안 되는 경로들 (로그인, 회원가입 등)
const authPaths = [
  '/auth/login',
  '/auth/register'
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('accessToken')?.value

  // Security monitoring
  const securityReport = SecurityMonitor.generateSecurityReport(request)
  if (securityReport.suspicious) {
    // Log suspicious activity
    await AuditLogger.logSecurity('SUSPICIOUS_ACTIVITY', undefined, {
      reasons: securityReport.reasons,
      url: pathname
    }, request)
    
    // For now, just log - in production you might want to block
    console.warn('Suspicious request detected:', securityReport)
  }

  // Rate limiting for different paths
  let rateLimitResult
  if (pathname.startsWith('/auth/')) {
    rateLimitResult = await withRateLimit(request, authLimiter)
  } else if (pathname.startsWith('/api/')) {
    rateLimitResult = await withRateLimit(request, apiLimiter)
  }

  if (rateLimitResult && !rateLimitResult.allowed) {
    await AuditLogger.logSecurity('RATE_LIMIT_EXCEEDED', undefined, {
      path: pathname,
      limit: 'exceeded'
    }, request)

    const response = new NextResponse(
      JSON.stringify({ error: 'Too many requests. Please try again later.' }),
      { 
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          ...rateLimitResult.headers
        }
      }
    )
    return applySecurityHeaders(response)
  }

  // 보호된 경로 확인
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path))
  const isAuthPath = authPaths.some(path => pathname.startsWith(path))

  // 토큰 검증
  let isAuthenticated = false
  let userId: string | undefined
  if (token) {
    const payload = await verifyAccessToken(token)
    isAuthenticated = !!payload
    userId = payload?.userId
  }

  // 보호된 경로에 인증 없이 접근하는 경우
  if (isProtectedPath && !isAuthenticated) {
    await AuditLogger.logSecurity('UNAUTHORIZED_ACCESS', undefined, {
      path: pathname,
      reason: 'No valid token'
    }, request)

    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    const response = NextResponse.redirect(loginUrl)
    return applySecurityHeaders(response)
  }

  // 인증된 사용자가 로그인/회원가입 페이지에 접근하는 경우
  if (isAuthPath && isAuthenticated) {
    const response = NextResponse.redirect(new URL('/dashboard', request.url))
    return applySecurityHeaders(response)
  }

  // Create response with security headers
  const response = NextResponse.next()
  
  // Add rate limit headers if applicable
  if (rateLimitResult) {
    Object.entries(rateLimitResult.headers).forEach(([key, value]) => {
      response.headers.set(key, value)
    })
  }

  return applySecurityHeaders(response)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}