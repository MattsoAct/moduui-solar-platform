import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * 프로젝트 투자 신청 API
 * POST /api/projects/apply
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      // 투자 정보
      investmentAmount,
      projectId,

      // 개인정보
      name,
      residentNumber,
      phoneNumber,
      telecom,

      // 계좌 정보
      selectedBank,
      accountNumber,

      // 추가 정보
      referralCode,
      couponCode,

      // 사용자 정보 (로그인 시)
      userId
    } = body

    // 1. 필수 필드 검증
    if (!investmentAmount || !name || !residentNumber || !phoneNumber) {
      return NextResponse.json(
        {
          success: false,
          error: '필수 정보를 모두 입력해주세요.'
        },
        { status: 400 }
      )
    }

    // 2. 최소 투자금액 검증
    if (investmentAmount < 1000000) {
      return NextResponse.json(
        {
          success: false,
          error: '최소 투자금액은 100만원입니다.'
        },
        { status: 400 }
      )
    }

    // 3. 계좌 정보 검증
    if (!selectedBank || !accountNumber) {
      return NextResponse.json(
        {
          success: false,
          error: '수익금 수령 계좌를 등록해주세요.'
        },
        { status: 400 }
      )
    }

    // TODO: 본인인증 확인 로직 추가
    // TODO: 주민등록번호 암호화

    // 4. 회원 생성 또는 조회
    let member
    if (userId) {
      member = await prisma.member.findFirst({
        where: { userId }
      })
    }

    // 회원이 없으면 생성 (간단한 버전)
    if (!member) {
      // 먼저 User 생성 (간단한 버전 - 실제로는 회원가입 프로세스 필요)
      const user = await prisma.user.create({
        data: {
          email: `temp_${Date.now()}@temp.com`, // 임시 이메일
          passwordHash: 'temp', // 임시 비밀번호
          phoneNumber: phoneNumber,
          isVerified: true,
          isActive: true
        }
      })

      // Member 생성
      member = await prisma.member.create({
        data: {
          userId: user.id,
          memberNumber: `M${Date.now()}`, // 임시 회원번호
          name: name,
          residentNumberEncrypted: residentNumber, // TODO: 실제로는 암호화 필요
          address: {
            street: '',
            city: '',
            zipCode: '',
            detail: ''
          },
          bankAccount: {
            bankCode: selectedBank,
            accountNumber: accountNumber,
            accountHolder: name
          },
          joinDate: new Date()
        }
      })
    }

    // 5. 투자 생성
    const fixedContribution = 100000 // 고정 출자금 10만원
    const memberLoan = investmentAmount // 조합원 차입금
    const totalAmount = fixedContribution + memberLoan
    const expectedMonthlyReturn = Math.round(investmentAmount * 0.079 / 12) // 연 7.9% / 12개월

    const investment = await prisma.investment.create({
      data: {
        memberId: member.id,
        projectId: projectId || 'default-project-id', // TODO: 실제 프로젝트 ID
        fixedContribution: fixedContribution,
        memberLoan: memberLoan,
        totalAmount: totalAmount,
        expectedMonthlyReturn: expectedMonthlyReturn,
        investmentDate: new Date(),
        status: 'PENDING',
        applicationData: {
          referralCode: referralCode || null,
          couponCode: couponCode || null,
          telecom: telecom
        }
      }
    })

    // 6. 가상계좌 생성 (실제로는 PG사 API 호출)
    const virtualAccount = await prisma.virtualAccount.create({
      data: {
        investmentId: investment.id,
        accountNumber: `9999${Date.now().toString().slice(-10)}`, // 임시 가상계좌
        bankCode: 'KB',
        bankName: 'KB국민은행',
        depositAmount: totalAmount,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7일 후 만료
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        investmentId: investment.id,
        memberId: member.id,
        memberNumber: member.memberNumber,
        totalAmount: totalAmount,
        virtualAccount: {
          bankName: virtualAccount.bankName,
          accountNumber: virtualAccount.accountNumber,
          depositAmount: virtualAccount.depositAmount,
          expiresAt: virtualAccount.expiresAt
        }
      },
      message: '투자 신청이 완료되었습니다.'
    })

  } catch (error) {
    console.error('투자 신청 오류:', error)
    return NextResponse.json(
      {
        success: false,
        error: '투자 신청 중 오류가 발생했습니다.'
      },
      { status: 500 }
    )
  }
}
