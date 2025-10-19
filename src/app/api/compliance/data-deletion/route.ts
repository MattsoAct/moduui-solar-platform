import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AuditLogger } from '@/lib/auditLogger'
import { createSecureResponse } from '@/lib/securityHeaders'
import { z } from 'zod'

const deletionRequestSchema = z.object({
  reason: z.string().min(10, '삭제 사유를 10자 이상 입력해주세요'),
  confirmPassword: z.string().min(1, '비밀번호를 입력해주세요'),
  confirmText: z.literal('DELETE_MY_DATA', {
    errorMap: () => ({ message: '"DELETE_MY_DATA"를 정확히 입력해주세요' })
  })
})

export async function POST(request: NextRequest) {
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
    const validatedData = deletionRequestSchema.parse(body)

    // 사용자 확인 및 비밀번호 검증
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        member: {
          include: {
            investments: {
              where: {
                status: {
                  in: ['ACTIVE', 'PENDING', 'UNDER_REVIEW', 'APPROVED', 'DEPOSIT_PENDING']
                }
              }
            }
          }
        }
      }
    })

    if (!user) {
      return createSecureResponse(
        JSON.stringify({ error: '사용자를 찾을 수 없습니다' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 비밀번호 확인
    const bcrypt = require('bcryptjs')
    const isValidPassword = await bcrypt.compare(validatedData.confirmPassword, user.passwordHash)
    
    if (!isValidPassword) {
      await AuditLogger.logSecurity('UNAUTHORIZED_ACCESS', user.id, {
        action: 'DATA_DELETION_ATTEMPT',
        reason: 'Invalid password'
      }, request)
      
      return createSecureResponse(
        JSON.stringify({ error: '비밀번호가 올바르지 않습니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 활성 투자가 있는지 확인
    if (user.member && user.member.investments.length > 0) {
      return createSecureResponse(
        JSON.stringify({ 
          error: '활성 투자가 있는 계정은 삭제할 수 없습니다. 먼저 모든 투자를 완료하거나 취소해주세요.',
          activeInvestments: user.member.investments.length
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 데이터 삭제 요청 생성 (즉시 삭제하지 않고 요청으로 처리)
    const deletionRequest = await prisma.$transaction(async (tx) => {
      // 삭제 요청 기록을 위한 임시 테이블이 없으므로 감사 로그로 기록
      await AuditLogger.logDataAccess('delete', 'USER_DATA_DELETION_REQUEST', user.id, 1, request)
      
      // 사용자 계정 비활성화
      await tx.user.update({
        where: { id: user.id },
        data: {
          isActive: false,
          email: `deleted_${user.id}@deleted.local`,
          phoneNumber: `deleted_${user.id}`
        }
      })

      // 조합원 정보가 있다면 상태 변경
      if (user.member) {
        await tx.member.update({
          where: { id: user.member.id },
          data: {
            status: 'WITHDRAWN'
          }
        })
      }

      return {
        requestId: `DEL_${user.id}_${Date.now()}`,
        userId: user.id,
        reason: validatedData.reason,
        requestedAt: new Date()
      }
    })

    // 관리자에게 알림 (실제 구현에서는 이메일 발송)
    console.log('Data deletion request created:', deletionRequest)

    return createSecureResponse(
      JSON.stringify({
        message: '데이터 삭제 요청이 접수되었습니다. 관리자 검토 후 30일 이내에 처리됩니다.',
        requestId: deletionRequest.requestId,
        requestedAt: deletionRequest.requestedAt,
        notice: '계정이 비활성화되었습니다. 삭제 요청을 취소하려면 고객센터로 연락해주세요.'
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

    console.error('Data deletion request error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '데이터 삭제 요청 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// 관리자용 삭제 요청 조회 API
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
    const user = await prisma.user.findUnique({
      where: { id: payload.userId }
    })

    if (!user || user.email !== 'admin@example.com') { // 임시 관리자 확인
      return createSecureResponse(
        JSON.stringify({ error: '관리자 권한이 필요합니다' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 삭제 요청된 사용자들 조회 (비활성화된 계정들)
    const deletionRequests = await prisma.user.findMany({
      where: {
        isActive: false,
        email: { startsWith: 'deleted_' }
      },
      include: {
        member: true
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })

    const formattedRequests = deletionRequests.map(user => ({
      userId: user.id,
      originalEmail: user.email.replace(/^deleted_\d+@deleted\.local$/, '[DELETED]'),
      memberNumber: user.member?.memberNumber || null,
      memberName: user.member?.name || null,
      requestedAt: user.updatedAt,
      status: 'PENDING'
    }))

    return createSecureResponse(
      JSON.stringify({
        deletionRequests: formattedRequests,
        total: formattedRequests.length
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Get deletion requests error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '삭제 요청 조회 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}