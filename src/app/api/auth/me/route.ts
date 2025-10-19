import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken, getUserById } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('accessToken')?.value

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'No access token provided'
          },
          timestamp: new Date()
        },
        { status: 401 }
      )
    }

    // 토큰 검증
    const payload = await verifyAccessToken(token)
    
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'Invalid or expired token'
          },
          timestamp: new Date()
        },
        { status: 401 }
      )
    }

    // 사용자 정보 가져오기
    const user = await getUserById(payload.userId)
    
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'AUTHENTICATION_ERROR',
            message: 'User not found'
          },
          timestamp: new Date()
        },
        { status: 401 }
      )
    }

    return NextResponse.json({
      success: true,
      data: user,
      timestamp: new Date()
    })

  } catch (error) {
    console.error('Error getting current user:', error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SYSTEM_ERROR',
          message: 'Failed to get user information',
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      },
      { status: 500 }
    )
  }
}