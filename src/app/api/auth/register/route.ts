import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { UserRegistrationData } from '@/types'
import { sendWelcomeNotification } from '@/lib/notificationService'

export async function POST(request: NextRequest) {
  try {
    const body: UserRegistrationData = await request.json()
    
    // 필수 필드 검증
    const { email, password, phoneNumber, name, residentNumber, address, bankAccount } = body
    
    if (!email || !password || !phoneNumber || !name || !residentNumber || !address || !bankAccount) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Missing required fields'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }

    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid email format'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }

    // 비밀번호 강도 검증 (최소 8자, 영문+숫자 포함)
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/
    if (!passwordRegex.test(password)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Password must be at least 8 characters long and contain both letters and numbers'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }

    // 휴대폰 번호 형식 검증
    const phoneRegex = /^010-\d{4}-\d{4}$/
    if (!phoneRegex.test(phoneNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid phone number format (010-XXXX-XXXX)'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }

    // 이메일 중복 확인
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUserByEmail) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Email already exists'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }

    // 휴대폰 번호 중복 확인
    const existingUserByPhone = await prisma.user.findFirst({
      where: { phoneNumber }
    })

    if (existingUserByPhone) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Phone number already exists'
          },
          timestamp: new Date()
        },
        { status: 400 }
      )
    }

    // 비밀번호 해싱
    const hashedPassword = await hashPassword(password)

    // 트랜잭션으로 사용자와 조합원 정보 생성
    const result = await prisma.$transaction(async (tx) => {
      // 사용자 생성
      const user = await tx.user.create({
        data: {
          email,
          passwordHash: hashedPassword,
          phoneNumber,
          isVerified: false // 실제로는 본인인증 후 true로 변경
        }
      })

      // 조합원 번호 생성 (M + 연도 + 순번)
      const currentYear = new Date().getFullYear()
      const memberCount = await tx.member.count()
      const memberNumber = `M${currentYear}${String(memberCount + 1).padStart(3, '0')}`

      // 조합원 정보 생성
      const member = await tx.member.create({
        data: {
          userId: user.id,
          memberNumber,
          name,
          residentNumberEncrypted: `encrypted_${residentNumber}`, // 실제로는 암호화 필요
          address,
          bankAccount,
          joinDate: new Date()
        }
      })

      return { user, member }
    })

    // 응답에서 민감한 정보 제거
    const { user, member } = result
    const safeUser = {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      member: {
        id: member.id,
        memberNumber: member.memberNumber,
        name: member.name,
        joinDate: member.joinDate,
        status: member.status
      }
    }

    // Send welcome notification
    try {
      await sendWelcomeNotification(
        user.id,
        user.email,
        member.name,
        user.phoneNumber
      )
      console.log(`Welcome notification sent to ${user.email}`)
    } catch (notificationError) {
      console.error('Failed to send welcome notification:', notificationError)
      // Don't fail the registration if notification fails
    }

    return NextResponse.json({
      success: true,
      data: safeUser,
      message: 'User registered successfully',
      timestamp: new Date()
    })

  } catch (error) {
    console.error('Error registering user:', error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SYSTEM_ERROR',
          message: 'Failed to register user',
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      },
      { status: 500 }
    )
  }
}