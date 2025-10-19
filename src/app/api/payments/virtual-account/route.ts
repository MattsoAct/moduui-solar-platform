import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PaymentGateway } from '@/lib/paymentGateway'
import { AuditLogger } from '@/lib/auditLogger'
import { createSecureResponse } from '@/lib/securityHeaders'
import { z } from 'zod'

const createVirtualAccountSchema = z.object({
  investmentId: z.string().uuid('유효한 투자 ID를 입력해주세요')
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
    const { investmentId } = createVirtualAccountSchema.parse(body)

    // 투자 정보 조회 및 권한 확인
    const investment = await prisma.investment.findUnique({
      where: { id: investmentId },
      include: {
        member: {
          include: {
            user: true
          }
        },
        project: true,
        virtualAccount: true
      }
    })

    if (!investment) {
      return createSecureResponse(
        JSON.stringify({ error: '투자 정보를 찾을 수 없습니다' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 권한 확인 (본인 투자만 가능)
    if (investment.member.user.id !== payload.userId) {
      await AuditLogger.logSecurity('UNAUTHORIZED_ACCESS', payload.userId, {
        action: 'CREATE_VIRTUAL_ACCOUNT',
        investmentId,
        reason: 'Not owner of investment'
      }, request)

      return createSecureResponse(
        JSON.stringify({ error: '권한이 없습니다' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 투자 상태 확인 (승인된 투자만 가상계좌 생성 가능)
    if (investment.status !== 'APPROVED') {
      return createSecureResponse(
        JSON.stringify({ 
          error: '승인된 투자만 가상계좌를 생성할 수 있습니다',
          currentStatus: investment.status
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 이미 가상계좌가 있는지 확인
    if (investment.virtualAccount) {
      // 만료되지 않은 계좌가 있으면 기존 계좌 반환
      if (investment.virtualAccount.expiresAt > new Date()) {
        return createSecureResponse(
          JSON.stringify({
            message: '기존 가상계좌 정보입니다',
            virtualAccount: {
              accountNumber: investment.virtualAccount.accountNumber,
              bankName: investment.virtualAccount.bankName,
              bankCode: investment.virtualAccount.bankCode,
              depositAmount: investment.virtualAccount.depositAmount,
              expiresAt: investment.virtualAccount.expiresAt,
              isDeposited: investment.virtualAccount.isDeposited
            }
          }),
          { headers: { 'Content-Type': 'application/json' } }
        )
      }
    }

    // 새 가상계좌 생성
    const virtualAccountInfo = await PaymentGateway.createVirtualAccount(
      investmentId,
      Number(investment.totalAmount),
      investment.member.name
    )

    // 데이터베이스에 가상계좌 정보 저장
    const virtualAccount = await prisma.$transaction(async (tx) => {
      // 기존 가상계좌가 있으면 삭제
      if (investment.virtualAccount) {
        await tx.virtualAccount.delete({
          where: { id: investment.virtualAccount.id }
        })
      }

      // 새 가상계좌 생성
      const newVirtualAccount = await tx.virtualAccount.create({
        data: {
          investmentId: investmentId,
          accountNumber: virtualAccountInfo.accountNumber,
          bankCode: virtualAccountInfo.bankCode,
          bankName: virtualAccountInfo.bankName,
          depositAmount: BigInt(virtualAccountInfo.depositAmount),
          expiresAt: virtualAccountInfo.expiresAt,
          isDeposited: false
        }
      })

      // 투자 상태를 입금 대기로 변경
      await tx.investment.update({
        where: { id: investmentId },
        data: { status: 'DEPOSIT_PENDING' }
      })

      return newVirtualAccount
    })

    // 감사 로그 기록
    await AuditLogger.logFinancial(
      'PAYMENT_CREATE',
      investmentId,
      payload.userId,
      Number(investment.totalAmount),
      {
        accountNumber: virtualAccountInfo.accountNumber,
        bankName: virtualAccountInfo.bankName,
        expiresAt: virtualAccountInfo.expiresAt
      },
      request
    )

    // 알림 발송 (SMS/이메일)
    // TODO: 실제 알림 서비스 연동
    console.log(`[NOTIFICATION] Virtual account created for ${investment.member.name}`)

    return createSecureResponse(
      JSON.stringify({
        message: '가상계좌가 성공적으로 생성되었습니다',
        virtualAccount: {
          accountNumber: virtualAccount.accountNumber,
          bankName: virtualAccount.bankName,
          bankCode: virtualAccount.bankCode,
          depositAmount: Number(virtualAccount.depositAmount),
          expiresAt: virtualAccount.expiresAt,
          isDeposited: virtualAccount.isDeposited,
          instructions: {
            message: '아래 계좌로 정확한 금액을 입금해주세요',
            notes: [
              '입금자명은 가입시 등록한 이름과 동일해야 합니다',
              '입금 기한을 꼭 확인해주세요',
              '입금 완료 후 자동으로 확인됩니다'
            ]
          }
        }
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

    console.error('Virtual account creation error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '가상계좌 생성 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// 가상계좌 정보 조회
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

    const { searchParams } = new URL(request.url)
    const investmentId = searchParams.get('investmentId')

    if (!investmentId) {
      return createSecureResponse(
        JSON.stringify({ error: '투자 ID가 필요합니다' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 투자 정보 및 가상계좌 조회
    const investment = await prisma.investment.findUnique({
      where: { id: investmentId },
      include: {
        member: {
          include: {
            user: true
          }
        },
        virtualAccount: true
      }
    })

    if (!investment) {
      return createSecureResponse(
        JSON.stringify({ error: '투자 정보를 찾을 수 없습니다' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 권한 확인
    if (investment.member.user.id !== payload.userId) {
      return createSecureResponse(
        JSON.stringify({ error: '권한이 없습니다' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    }

    if (!investment.virtualAccount) {
      return createSecureResponse(
        JSON.stringify({ error: '가상계좌 정보가 없습니다' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const virtualAccount = investment.virtualAccount
    const isExpired = virtualAccount.expiresAt < new Date()

    return createSecureResponse(
      JSON.stringify({
        virtualAccount: {
          accountNumber: virtualAccount.accountNumber,
          bankName: virtualAccount.bankName,
          bankCode: virtualAccount.bankCode,
          depositAmount: Number(virtualAccount.depositAmount),
          expiresAt: virtualAccount.expiresAt,
          isDeposited: virtualAccount.isDeposited,
          isExpired,
          depositedAt: virtualAccount.depositedAt,
          status: virtualAccount.isDeposited ? 'COMPLETED' : 
                   isExpired ? 'EXPIRED' : 'PENDING'
        }
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Virtual account inquiry error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '가상계좌 조회 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}