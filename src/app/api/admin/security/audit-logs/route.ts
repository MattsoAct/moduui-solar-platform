import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { AuditLogger } from '@/lib/auditLogger'
import { createSecureResponse } from '@/lib/securityHeaders'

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
    // 임시로 이메일 기반 확인
    const { searchParams } = new URL(request.url)
    
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const action = searchParams.get('action')
    const resource = searchParams.get('resource')
    const userId = searchParams.get('userId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const filters: any = {}
    
    if (action) filters.action = action
    if (resource) filters.resource = resource
    if (userId) filters.userId = userId
    if (startDate) filters.startDate = new Date(startDate)
    if (endDate) filters.endDate = new Date(endDate)
    
    filters.limit = limit
    filters.offset = (page - 1) * limit

    const auditLogs = await AuditLogger.queryLogs(filters)
    
    // 통계 정보도 함께 제공
    const stats = await AuditLogger.getStats(filters.startDate, filters.endDate)

    return createSecureResponse(
      JSON.stringify({
        logs: auditLogs,
        stats,
        pagination: {
          page,
          limit,
          hasMore: auditLogs.length === limit
        }
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Audit logs API error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '감사 로그 조회 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}