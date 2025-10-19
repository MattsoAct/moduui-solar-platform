import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { createSecureResponse } from '@/lib/securityHeaders'
import { AuditLogger } from '@/lib/auditLogger'
import { z } from 'zod'

const securitySettingsSchema = z.object({
  rateLimiting: z.object({
    enabled: z.boolean(),
    authLimit: z.number().min(1).max(100),
    apiLimit: z.number().min(1).max(1000),
    strictLimit: z.number().min(1).max(50)
  }),
  passwordPolicy: z.object({
    minLength: z.number().min(6).max(50),
    requireUppercase: z.boolean(),
    requireLowercase: z.boolean(),
    requireNumbers: z.boolean(),
    requireSpecialChars: z.boolean(),
    maxAge: z.number().min(30).max(365) // days
  }),
  sessionSecurity: z.object({
    accessTokenExpiry: z.number().min(300).max(86400), // 5 minutes to 24 hours
    refreshTokenExpiry: z.number().min(86400).max(2592000), // 1 day to 30 days
    maxConcurrentSessions: z.number().min(1).max(10)
  }),
  auditLogging: z.object({
    enabled: z.boolean(),
    retentionDays: z.number().min(30).max(2555), // 30 days to 7 years
    logLevel: z.enum(['ERROR', 'WARN', 'INFO', 'DEBUG'])
  }),
  dataProtection: z.object({
    encryptionEnabled: z.boolean(),
    dataRetentionDays: z.number().min(30).max(2555),
    automaticBackup: z.boolean(),
    backupEncryption: z.boolean()
  })
})

// 기본 보안 설정
const DEFAULT_SECURITY_SETTINGS = {
  rateLimiting: {
    enabled: true,
    authLimit: 5,
    apiLimit: 100,
    strictLimit: 10
  },
  passwordPolicy: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxAge: 90
  },
  sessionSecurity: {
    accessTokenExpiry: 3600, // 1 hour
    refreshTokenExpiry: 604800, // 7 days
    maxConcurrentSessions: 3
  },
  auditLogging: {
    enabled: true,
    retentionDays: 365,
    logLevel: 'INFO' as const
  },
  dataProtection: {
    encryptionEnabled: true,
    dataRetentionDays: 2555, // 7 years
    automaticBackup: true,
    backupEncryption: true
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (!token) {
      return createSecureResponse(
        JSON.stringify({ error: '인증 토큰이 필요합니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return createSecureResponse(
        JSON.stringify({ error: '유효하지 않은 토큰입니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 관리자 권한 확인 (실제 구현에서는 역할 기반 권한 확인)
    // 현재는 기본 설정 반환
    const settings = DEFAULT_SECURITY_SETTINGS

    return createSecureResponse(
      JSON.stringify({
        settings,
        lastUpdated: new Date().toISOString(),
        updatedBy: 'system'
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Security settings GET error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '보안 설정 조회 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (!token) {
      return createSecureResponse(
        JSON.stringify({ error: '인증 토큰이 필요합니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return createSecureResponse(
        JSON.stringify({ error: '유효하지 않은 토큰입니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const body = await request.json()
    const validatedSettings = securitySettingsSchema.parse(body)

    // 현재 설정과 비교하여 변경사항 로깅
    const currentSettings = DEFAULT_SECURITY_SETTINGS
    
    await AuditLogger.logAdmin(
      'UPDATE_SECURITY_SETTINGS',
      'SECURITY_SETTINGS',
      'security-config',
      payload.userId,
      currentSettings,
      validatedSettings,
      request
    )

    // 실제 구현에서는 데이터베이스나 설정 파일에 저장
    // 현재는 로깅만 수행

    return createSecureResponse(
      JSON.stringify({
        message: '보안 설정이 성공적으로 업데이트되었습니다',
        settings: validatedSettings,
        updatedAt: new Date().toISOString(),
        updatedBy: payload.userId
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    if (error instanceof z.ZodError) {
      return createSecureResponse(
        JSON.stringify({
          error: '입력 데이터가 올바르지 않습니다',
          details: error.errors
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    console.error('Security settings PUT error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '보안 설정 업데이트 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}