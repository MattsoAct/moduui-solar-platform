import { NextRequest, NextResponse } from 'next/server'
import { createHash, randomBytes } from 'crypto'
import { AuditLogger } from './auditLogger'

// CSRF 토큰 관리
class CSRFTokenManager {
  private static tokens = new Map<string, { token: string; expires: number }>()

  static generateToken(sessionId: string): string {
    const token = randomBytes(32).toString('hex')
    const expires = Date.now() + 60 * 60 * 1000 // 1시간
    
    this.tokens.set(sessionId, { token, expires })
    return token
  }

  static validateToken(sessionId: string, token: string): boolean {
    const stored = this.tokens.get(sessionId)
    if (!stored || stored.expires < Date.now()) {
      this.tokens.delete(sessionId)
      return false
    }
    
    return stored.token === token
  }

  static cleanExpiredTokens(): void {
    const now = Date.now()
    for (const [sessionId, data] of this.tokens.entries()) {
      if (data.expires < now) {
        this.tokens.delete(sessionId)
      }
    }
  }
}

// 세션 관리
export class SessionManager {
  private static sessions = new Map<string, {
    userId: string
    createdAt: number
    lastActivity: number
    ipAddress: string
    userAgent: string
  }>()

  static createSession(userId: string, ipAddress: string, userAgent: string): string {
    const sessionId = randomBytes(32).toString('hex')
    const now = Date.now()
    
    this.sessions.set(sessionId, {
      userId,
      createdAt: now,
      lastActivity: now,
      ipAddress,
      userAgent
    })

    AuditLogger.log({
      action: 'SESSION_CREATED',
      resource: 'session',
      userId,
      metadata: { sessionId, ipAddress }
    })
    return sessionId
  }

  static validateSession(sessionId: string, ipAddress: string, userAgent: string): string | null {
    const session = this.sessions.get(sessionId)
    if (!session) return null

    // 세션 만료 체크 (24시간)
    if (Date.now() - session.createdAt > 24 * 60 * 60 * 1000) {
      this.sessions.delete(sessionId)
      return null
    }

    // IP 주소 변경 체크 (보안 강화)
    if (session.ipAddress !== ipAddress) {
      AuditLogger.log({
        action: 'SESSION_IP_MISMATCH',
        resource: 'session',
        userId: session.userId,
        metadata: { 
          sessionId, 
          originalIp: session.ipAddress, 
          newIp: ipAddress 
        }
      })
      this.sessions.delete(sessionId)
      return null
    }

    // 활동 시간 업데이트
    session.lastActivity = Date.now()
    return session.userId
  }

  static destroySession(sessionId: string): void {
    const session = this.sessions.get(sessionId)
    if (session) {
      AuditLogger.log({
        action: 'SESSION_DESTROYED',
        resource: 'session',
        userId: session.userId,
        metadata: { sessionId }
      })
      this.sessions.delete(sessionId)
    }
  }

  static cleanInactiveSessions(): void {
    const now = Date.now()
    const inactivityLimit = 2 * 60 * 60 * 1000 // 2시간

    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.lastActivity > inactivityLimit) {
        this.sessions.delete(sessionId)
      }
    }
  }
}

// 입력 검증 및 새니타이제이션
export class InputValidator {
  private static readonly XSS_PATTERNS = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
    /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
    /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi
  ]

  private static readonly SQL_INJECTION_PATTERNS = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/gi,
    /(\b(OR|AND)\s+\d+\s*=\s*\d+)/gi,
    /(--|\/\*|\*\/|;)/g,
    /(\b(SCRIPT|JAVASCRIPT|VBSCRIPT|ONLOAD|ONERROR|ONCLICK)\b)/gi
  ]

  static sanitizeInput(input: string): string {
    if (typeof input !== 'string') return ''
    
    let sanitized = input
    
    // XSS 방지
    this.XSS_PATTERNS.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '')
    })
    
    // HTML 엔티티 인코딩
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
    
    return sanitized.trim()
  }

  static validateSQLInput(input: string): boolean {
    return !this.SQL_INJECTION_PATTERNS.some(pattern => pattern.test(input))
  }

  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email) && email.length <= 254
  }

  static validatePhoneNumber(phone: string): boolean {
    const phoneRegex = /^010-\d{4}-\d{4}$/
    return phoneRegex.test(phone)
  }

  static validateAmount(amount: number): boolean {
    return Number.isInteger(amount) && amount >= 0 && amount <= 1000000000
  }
}

// 브루트 포스 공격 방지
export class BruteForceProtection {
  private static attempts = new Map<string, { count: number; lastAttempt: number; blocked: boolean }>()

  static recordFailedAttempt(identifier: string): boolean {
    const now = Date.now()
    const existing = this.attempts.get(identifier)
    
    if (!existing) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now, blocked: false })
      return false
    }

    // 1시간 후 리셋
    if (now - existing.lastAttempt > 60 * 60 * 1000) {
      this.attempts.set(identifier, { count: 1, lastAttempt: now, blocked: false })
      return false
    }

    existing.count++
    existing.lastAttempt = now

    // 5회 실패 시 1시간 차단
    if (existing.count >= 5) {
      existing.blocked = true
      AuditLogger.log({
        action: 'BRUTE_FORCE_DETECTED',
        resource: 'security',
        metadata: { identifier, attempts: existing.count }
      })
      return true
    }

    return false
  }

  static isBlocked(identifier: string): boolean {
    const attempt = this.attempts.get(identifier)
    if (!attempt) return false

    // 차단 해제 (1시간 후)
    if (Date.now() - attempt.lastAttempt > 60 * 60 * 1000) {
      this.attempts.delete(identifier)
      return false
    }

    return attempt.blocked
  }

  static clearAttempts(identifier: string): void {
    this.attempts.delete(identifier)
  }
}

// 보안 헤더 미들웨어
export function securityHeadersMiddleware(request: NextRequest): NextResponse {
  const response = NextResponse.next()

  // 보안 헤더 설정
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  // HSTS (HTTPS 환경에서만)
  if (request.nextUrl.protocol === 'https:') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }

  // CSP 설정
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ')
  
  response.headers.set('Content-Security-Policy', csp)

  return response
}

// API 보안 미들웨어
export async function apiSecurityMiddleware(
  request: NextRequest,
  handler: (req: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown'
  const userAgent = request.headers.get('user-agent') || 'unknown'

  // 브루트 포스 체크
  if (BruteForceProtection.isBlocked(clientIp)) {
    AuditLogger.log({
      action: 'BLOCKED_REQUEST',
      resource: 'security',
      metadata: { clientIp, reason: 'brute_force', userAgent }
    })
    return NextResponse.json(
      { error: 'Too many failed attempts. Please try again later.' },
      { status: 429 }
    )
  }

  // 입력 검증
  if (request.method === 'POST' || request.method === 'PUT') {
    try {
      const body = await request.json()
      
      // 모든 문자열 입력 검증
      const validateObject = (obj: any): boolean => {
        for (const [key, value] of Object.entries(obj)) {
          if (typeof value === 'string') {
            if (!InputValidator.validateSQLInput(value)) {
              AuditLogger.log({
                action: 'SQL_INJECTION_ATTEMPT',
                resource: 'security',
                metadata: { clientIp, field: key, value }
              })
              return false
            }
          } else if (typeof value === 'object' && value !== null) {
            if (!validateObject(value)) return false
          }
        }
        return true
      }

      if (!validateObject(body)) {
        return NextResponse.json(
          { error: 'Invalid input detected' },
          { status: 400 }
        )
      }
    } catch (error) {
      // JSON 파싱 오류는 무시 (다른 미들웨어에서 처리)
    }
  }

  // CSRF 토큰 검증 (POST, PUT, DELETE 요청)
  if (['POST', 'PUT', 'DELETE'].includes(request.method)) {
    const csrfToken = request.headers.get('x-csrf-token')
    const sessionId = request.cookies.get('session-id')?.value

    if (!csrfToken || !sessionId || !CSRFTokenManager.validateToken(sessionId, csrfToken)) {
      AuditLogger.log({
        action: 'CSRF_TOKEN_INVALID',
        resource: 'security',
        metadata: { clientIp, sessionId, hasToken: !!csrfToken }
      })
      return NextResponse.json(
        { error: 'Invalid CSRF token' },
        { status: 403 }
      )
    }
  }

  return handler(request)
}

// 정기 정리 작업
setInterval(() => {
  CSRFTokenManager.cleanExpiredTokens()
  SessionManager.cleanInactiveSessions()
}, 60 * 60 * 1000) // 1시간마다

export { CSRFTokenManager }