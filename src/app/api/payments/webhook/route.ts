import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { PaymentGateway } from '@/lib/paymentGateway'
import { AuditLogger } from '@/lib/auditLogger'
import { createSecureResponse } from '@/lib/securityHeaders'
import { z } from 'zod'

// 웹훅 데이터 스키마
const webhookSchema = z.object({
  transactionId: z.string(),
  accountNumber: z.string(),
  depositAmount: z.number(),
  depositorName: z.string(),
  depositedAt: z.string(),
  bankTransactionId: z.string(),
  signature: z.string().optional() // 실제 PG에서는 서명 검증 필요
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const webhookData = webhookSchema.parse(body)

    // 개발 환경에서는 서명 검증 스킵
    if (process.env.NODE_ENV === 'production') {
      // 실제 환경에서는 웹훅 서명 검증
      const signature = request.headers.get('x-webhook-signature')
      const webhookSecret = process.env.WEBHOOK_SECRET

      if (!signature || !webhookSecret) {
        await AuditLogger.logSecurity('UNAUTHORIZED_ACCESS', undefined, {
          action: 'WEBHOOK_NO_SIGNATURE',
          accountNumber: webhookData.accountNumber
        }, request)

        return createSecureResponse(
          JSON.stringify({ error: 'Unauthorized' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      }

      const isValidSignature = PaymentGateway.verifyWebhookSignature(
        JSON.stringify(body),
        signature,
        webhookSecret
      )

      if (!isValidSignature) {
        await AuditLogger.logSecurity('UNAUTHORIZED_ACCESS', undefined, {
          action: 'WEBHOOK_INVALID_SIGNATURE',
          accountNumber: webhookData.accountNumber
        }, request)

        return createSecureResponse(
          JSON.stringify({ error: 'Invalid signature' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )
      }
    }

    // 가상계좌 정보 조회
    const virtualAccount = await prisma.virtualAccount.findUnique({
      where: { accountNumber: webhookData.accountNumber },
      include: {
        investment: {
          include: {
            member: {
              include: {
                user: true
              }
            },
            project: true
          }
        }
      }
    })

    if (!virtualAccount) {
      console.warn(`Virtual account not found: ${webhookData.accountNumber}`)
      return createSecureResponse(
        JSON.stringify({ error: 'Virtual account not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 이미 입금 처리된 경우
    if (virtualAccount.isDeposited) {
      console.log(`Already deposited: ${webhookData.accountNumber}`)
      return createSecureResponse(
        JSON.stringify({ message: 'Already processed' }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 입금 금액 검증
    const expectedAmount = Number(virtualAccount.depositAmount)
    if (webhookData.depositAmount !== expectedAmount) {
      await AuditLogger.logFinancial(
        'PAYMENT_FAIL',
        virtualAccount.investment.id,
        virtualAccount.investment.member.user.id,
        webhookData.depositAmount,
        {
          reason: 'Amount mismatch',
          expected: expectedAmount,
          received: webhookData.depositAmount,
          accountNumber: webhookData.accountNumber
        },
        request
      )

      // 금액 불일치 시 관리자에게 알림
      console.error(`Amount mismatch for ${webhookData.accountNumber}: expected ${expectedAmount}, received ${webhookData.depositAmount}`)
      
      return createSecureResponse(
        JSON.stringify({ 
          error: 'Amount mismatch',
          expected: expectedAmount,
          received: webhookData.depositAmount
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 만료 시간 확인
    const depositedAt = new Date(webhookData.depositedAt)
    if (depositedAt > virtualAccount.expiresAt) {
      await AuditLogger.logFinancial(
        'PAYMENT_FAIL',
        virtualAccount.investment.id,
        virtualAccount.investment.member.user.id,
        webhookData.depositAmount,
        {
          reason: 'Expired account',
          expiresAt: virtualAccount.expiresAt,
          depositedAt: depositedAt,
          accountNumber: webhookData.accountNumber
        },
        request
      )

      return createSecureResponse(
        JSON.stringify({ 
          error: 'Virtual account expired',
          expiresAt: virtualAccount.expiresAt,
          depositedAt: depositedAt
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 입금 처리
    const result = await prisma.$transaction(async (tx) => {
      // 가상계좌 상태 업데이트
      const updatedVirtualAccount = await tx.virtualAccount.update({
        where: { id: virtualAccount.id },
        data: {
          isDeposited: true,
          depositedAt: depositedAt
        }
      })

      // 투자 상태를 입금 완료로 변경
      const updatedInvestment = await tx.investment.update({
        where: { id: virtualAccount.investment.id },
        data: { 
          status: 'DEPOSIT_COMPLETE'
        }
      })

      // 프로젝트 현재 투자 금액 업데이트
      await tx.project.update({
        where: { id: virtualAccount.investment.project.id },
        data: {
          currentAmount: {
            increment: virtualAccount.investment.totalAmount
          }
        }
      })

      return {
        virtualAccount: updatedVirtualAccount,
        investment: updatedInvestment
      }
    })

    // 감사 로그 기록
    await AuditLogger.logFinancial(
      'PAYMENT_COMPLETE',
      virtualAccount.investment.id,
      virtualAccount.investment.member.user.id,
      webhookData.depositAmount,
      {
        accountNumber: webhookData.accountNumber,
        bankTransactionId: webhookData.bankTransactionId,
        depositorName: webhookData.depositorName,
        depositedAt: depositedAt
      },
      request
    )

    // 투자 완료 알림 발송
    // TODO: 실제 알림 서비스 연동
    console.log(`[NOTIFICATION] Deposit completed for investment ${virtualAccount.investment.id}`)

    // 프로젝트 펀딩 완료 확인
    const project = await prisma.project.findUnique({
      where: { id: virtualAccount.investment.project.id }
    })

    if (project && project.currentAmount >= project.targetAmount) {
      // 프로젝트 상태를 펀딩 완료로 변경
      await prisma.project.update({
        where: { id: project.id },
        data: { status: 'FUNDING_COMPLETE' }
      })

      console.log(`[PROJECT] Funding completed for project ${project.id}`)
    }

    return createSecureResponse(
      JSON.stringify({
        message: 'Deposit processed successfully',
        transactionId: webhookData.transactionId,
        investmentId: virtualAccount.investment.id,
        status: 'DEPOSIT_COMPLETE'
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Webhook validation error:', error.errors)
      return createSecureResponse(
        JSON.stringify({
          error: 'Invalid webhook data',
          details: error.errors
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    console.error('Webhook processing error:', error)
    
    // 웹훅 처리 실패 로깅
    await AuditLogger.logSecurity('SYSTEM_ERROR', undefined, {
      action: 'WEBHOOK_PROCESSING_FAILED',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, request)

    return createSecureResponse(
      JSON.stringify({ error: 'Webhook processing failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// 웹훅 테스트용 엔드포인트 (개발 환경에서만 사용)
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== 'development') {
    return createSecureResponse(
      JSON.stringify({ error: 'Not available in production' }),
      { status: 404, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const { searchParams } = new URL(request.url)
  const accountNumber = searchParams.get('accountNumber')

  if (!accountNumber) {
    return createSecureResponse(
      JSON.stringify({ error: 'Account number required' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )
  }

  // 테스트용 웹훅 데이터 생성
  const testWebhookData = {
    transactionId: `TEST_${Date.now()}`,
    accountNumber: accountNumber,
    depositAmount: 10000000, // 1천만원 (테스트)
    depositorName: '홍길동',
    depositedAt: new Date().toISOString(),
    bankTransactionId: `BANK_TEST_${Date.now()}`
  }

  // 자기 자신에게 웹훅 요청 보내기
  try {
    const webhookUrl = new URL('/api/payments/webhook', request.url)
    const response = await fetch(webhookUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testWebhookData)
    })

    const result = await response.json()

    return createSecureResponse(
      JSON.stringify({
        message: 'Test webhook sent',
        webhookData: testWebhookData,
        result: result
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return createSecureResponse(
      JSON.stringify({ 
        error: 'Test webhook failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}