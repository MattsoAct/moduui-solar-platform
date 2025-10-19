import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PaymentGateway } from '@/lib/paymentGateway'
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

    // 권한 확인
    if (investment.member.user.id !== payload.userId) {
      return createSecureResponse(
        JSON.stringify({ error: '권한이 없습니다' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 가상계좌가 없는 경우
    if (!investment.virtualAccount) {
      return createSecureResponse(
        JSON.stringify({
          investmentStatus: investment.status,
          paymentStatus: 'NO_ACCOUNT',
          message: '가상계좌가 생성되지 않았습니다'
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }

    const virtualAccount = investment.virtualAccount
    const now = new Date()
    const isExpired = virtualAccount.expiresAt < now

    // 이미 입금 완료된 경우
    if (virtualAccount.isDeposited) {
      return createSecureResponse(
        JSON.stringify({
          investmentStatus: investment.status,
          paymentStatus: 'COMPLETED',
          virtualAccount: {
            accountNumber: virtualAccount.accountNumber,
            bankName: virtualAccount.bankName,
            depositAmount: Number(virtualAccount.depositAmount),
            depositedAt: virtualAccount.depositedAt,
            isDeposited: true
          },
          message: '입금이 완료되었습니다'
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 만료된 경우
    if (isExpired) {
      return createSecureResponse(
        JSON.stringify({
          investmentStatus: investment.status,
          paymentStatus: 'EXPIRED',
          virtualAccount: {
            accountNumber: virtualAccount.accountNumber,
            bankName: virtualAccount.bankName,
            depositAmount: Number(virtualAccount.depositAmount),
            expiresAt: virtualAccount.expiresAt,
            isExpired: true
          },
          message: '가상계좌가 만료되었습니다'
        }),
        { headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 실시간 입금 확인 (PG사 API 호출)
    const depositCheck = await PaymentGateway.verifyDeposit(
      virtualAccount.accountNumber,
      Number(virtualAccount.depositAmount)
    )

    if (depositCheck) {
      // 입금이 확인된 경우 웹훅 시뮬레이션
      try {
        const webhookUrl = new URL('/api/payments/webhook', request.url)
        await fetch(webhookUrl.toString(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            transactionId: depositCheck.transactionId,
            accountNumber: depositCheck.accountNumber,
            depositAmount: depositCheck.depositAmount,
            depositorName: depositCheck.depositorName,
            depositedAt: depositCheck.depositedAt.toISOString(),
            bankTransactionId: depositCheck.bankTransactionId
          })
        })

        return createSecureResponse(
          JSON.stringify({
            investmentStatus: 'DEPOSIT_COMPLETE',
            paymentStatus: 'COMPLETED',
            virtualAccount: {
              accountNumber: virtualAccount.accountNumber,
              bankName: virtualAccount.bankName,
              depositAmount: Number(virtualAccount.depositAmount),
              depositedAt: depositCheck.depositedAt,
              isDeposited: true
            },
            message: '입금이 확인되었습니다'
          }),
          { headers: { 'Content-Type': 'application/json' } }
        )
      } catch (error) {
        console.error('Webhook simulation failed:', error)
      }
    }

    // 입금 대기 중
    const remainingTime = virtualAccount.expiresAt.getTime() - now.getTime()
    const remainingHours = Math.floor(remainingTime / (1000 * 60 * 60))
    const remainingMinutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60))

    return createSecureResponse(
      JSON.stringify({
        investmentStatus: investment.status,
        paymentStatus: 'PENDING',
        virtualAccount: {
          accountNumber: virtualAccount.accountNumber,
          bankName: virtualAccount.bankName,
          bankCode: virtualAccount.bankCode,
          depositAmount: Number(virtualAccount.depositAmount),
          expiresAt: virtualAccount.expiresAt,
          remainingTime: {
            hours: remainingHours,
            minutes: remainingMinutes,
            total: remainingTime
          },
          isDeposited: false
        },
        message: '입금을 기다리고 있습니다',
        instructions: {
          message: '아래 계좌로 정확한 금액을 입금해주세요',
          notes: [
            '입금자명은 가입시 등록한 이름과 동일해야 합니다',
            `입금 기한: ${virtualAccount.expiresAt.toLocaleString('ko-KR')}`,
            '입금 완료 후 자동으로 확인됩니다 (최대 10분 소요)'
          ]
        }
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Payment status check error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '결제 상태 조회 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

// 관리자용 결제 상태 일괄 조회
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

    // 관리자 권한 확인 (실제 구현에서는 역할 기반 확인)
    // 임시로 특정 이메일로 확인
    const user = await prisma.user.findUnique({
      where: { id: payload.userId }
    })

    if (!user || user.email !== 'admin@example.com') {
      return createSecureResponse(
        JSON.stringify({ error: '관리자 권한이 필요합니다' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 입금 대기 중인 가상계좌들 조회
    const pendingAccounts = await prisma.virtualAccount.findMany({
      where: {
        isDeposited: false,
        expiresAt: {
          gt: new Date() // 만료되지 않은 것만
        }
      },
      include: {
        investment: {
          include: {
            member: true,
            project: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // 각 계좌의 입금 상태 확인
    const statusChecks = await Promise.all(
      pendingAccounts.map(async (account) => {
        try {
          const depositCheck = await PaymentGateway.verifyDeposit(
            account.accountNumber,
            Number(account.depositAmount)
          )

          return {
            accountNumber: account.accountNumber,
            investmentId: account.investment.id,
            memberName: account.investment.member.name,
            projectName: account.investment.project.name,
            depositAmount: Number(account.depositAmount),
            expiresAt: account.expiresAt,
            isDeposited: !!depositCheck,
            depositInfo: depositCheck
          }
        } catch (error) {
          return {
            accountNumber: account.accountNumber,
            investmentId: account.investment.id,
            memberName: account.investment.member.name,
            projectName: account.investment.project.name,
            depositAmount: Number(account.depositAmount),
            expiresAt: account.expiresAt,
            isDeposited: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          }
        }
      })
    )

    return createSecureResponse(
      JSON.stringify({
        message: '결제 상태 일괄 조회 완료',
        totalAccounts: pendingAccounts.length,
        statusChecks: statusChecks,
        summary: {
          pending: statusChecks.filter(s => !s.isDeposited && !s.error).length,
          deposited: statusChecks.filter(s => s.isDeposited).length,
          errors: statusChecks.filter(s => s.error).length
        }
      }),
      { headers: { 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Bulk payment status check error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '일괄 결제 상태 조회 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}