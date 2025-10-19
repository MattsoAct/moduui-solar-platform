import { NextResponse } from 'next/server'

/**
 * Security headers configuration
 */
export const SECURITY_HEADERS = {
  // Prevent XSS attacks
  'X-XSS-Protection': '1; mode=block',
  
  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',
  
  // Prevent clickjacking
  'X-Frame-Options': 'DENY',
  
  // Referrer policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // Permissions policy (formerly Feature Policy)
  'Permissions-Policy': [
    'camera=()',
    'microphone=()',
    'geolocation=()',
    'payment=(self)',
    'usb=()',
    'magnetometer=()',
    'gyroscope=()',
    'accelerometer=()'
  ].join(', '),
  
  // Content Security Policy
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://api.* wss:",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests"
  ].join('; '),
  
  // Strict Transport Security (HTTPS only)
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload'
}

/**
 * Apply security headers to response
 */
export function applySecurityHeaders(response: NextResponse): NextResponse {
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  
  return response
}

/**
 * Create response with security headers
 */
export function createSecureResponse(
  body?: BodyInit | null,
  init?: ResponseInit
): NextResponse {
  const response = new NextResponse(body, init)
  return applySecurityHeaders(response)
}

/**
 * CSRF token utilities
 */
export class CSRFProtection {
  private static readonly TOKEN_HEADER = 'X-CSRF-Token'
  private static readonly TOKEN_COOKIE = 'csrf-token'
  
  /**
   * Generate CSRF token
   */
  static generateToken(): string {
    const crypto = require('crypto')
    return crypto.randomBytes(32).toString('hex')
  }
  
  /**
   * Validate CSRF token
   */
  static validateToken(request: Request, expectedToken: string): boolean {
    const headerToken = request.headers.get(this.TOKEN_HEADER)
    const cookieToken = this.getCookieToken(request)
    
    return (headerToken === expectedToken) || (cookieToken === expectedToken)
  }
  
  /**
   * Get CSRF token from cookie
   */
  private static getCookieToken(request: Request): string | null {
    const cookieHeader = request.headers.get('cookie')
    if (!cookieHeader) return null
    
    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=')
      acc[key] = value
      return acc
    }, {} as Record<string, string>)
    
    return cookies[this.TOKEN_COOKIE] || null
  }
  
  /**
   * Set CSRF token in response
   */
  static setTokenCookie(response: NextResponse, token: string): void {
    response.cookies.set(this.TOKEN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 // 24 hours
    })
  }
}

/**
 * Input sanitization utilities
 */
export class InputSanitizer {
  /**
   * Sanitize HTML input to prevent XSS
   */
  static sanitizeHtml(input: string): string {
    return input
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
  }
  
  /**
   * Sanitize SQL input (basic protection, use parameterized queries)
   */
  static sanitizeSql(input: string): string {
    return input
      .replace(/'/g, "''")
      .replace(/;/g, '')
      .replace(/--/g, '')
      .replace(/\/\*/g, '')
      .replace(/\*\//g, '')
  }
  
  /**
   * Validate and sanitize email
   */
  static sanitizeEmail(email: string): string | null {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const sanitized = email.trim().toLowerCase()
    
    if (!emailRegex.test(sanitized)) {
      return null
    }
    
    return sanitized
  }
  
  /**
   * Validate and sanitize phone number
   */
  static sanitizePhoneNumber(phone: string): string | null {
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '')
    
    // Korean phone number validation
    if (digits.length === 10 || digits.length === 11) {
      return digits
    }
    
    return null
  }
  
  /**
   * Sanitize resident registration number
   */
  static sanitizeResidentNumber(residentNumber: string): string | null {
    const digits = residentNumber.replace(/\D/g, '')
    
    if (digits.length === 13) {
      return digits
    }
    
    return null
  }
  
  /**
   * Remove potentially dangerous characters from general input
   */
  static sanitizeGeneralInput(input: string): string {
    return input
      .replace(/[<>\"'%;()&+]/g, '')
      .trim()
  }
}

/**
 * Security monitoring utilities
 */
export class SecurityMonitor {
  private static suspiciousPatterns = [
    /script/i,
    /javascript/i,
    /vbscript/i,
    /onload/i,
    /onerror/i,
    /onclick/i,
    /eval\(/i,
    /expression\(/i,
    /union.*select/i,
    /drop.*table/i,
    /insert.*into/i,
    /delete.*from/i
  ]
  
  /**
   * Check for suspicious input patterns
   */
  static isSuspiciousInput(input: string): boolean {
    return this.suspiciousPatterns.some(pattern => pattern.test(input))
  }
  
  /**
   * Check for suspicious request patterns
   */
  static isSuspiciousRequest(request: Request): {
    suspicious: boolean
    reasons: string[]
  } {
    const reasons: string[] = []
    
    // Check for suspicious headers
    const userAgent = request.headers.get('user-agent')
    if (!userAgent || userAgent.length < 10) {
      reasons.push('Missing or suspicious user agent')
    }
    
    // Check for suspicious referer
    const referer = request.headers.get('referer')
    if (referer && !referer.includes(process.env.NEXT_PUBLIC_APP_URL || '')) {
      reasons.push('Suspicious referer')
    }
    
    // Check for too many headers (potential attack)
    if (Array.from(request.headers.keys()).length > 50) {
      reasons.push('Too many headers')
    }
    
    return {
      suspicious: reasons.length > 0,
      reasons
    }
  }
  
  /**
   * Generate security report
   */
  static generateSecurityReport(request: Request, additionalData?: any): {
    timestamp: string
    ip: string
    userAgent: string
    method: string
    url: string
    suspicious: boolean
    reasons: string[]
    additionalData?: any
  } {
    const suspiciousCheck = this.isSuspiciousRequest(request)
    
    return {
      timestamp: new Date().toISOString(),
      ip: request.headers.get('x-forwarded-for') || 
          request.headers.get('x-real-ip') || 
          'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown',
      method: request.method,
      url: request.url,
      suspicious: suspiciousCheck.suspicious,
      reasons: suspiciousCheck.reasons,
      additionalData
    }
  }
}