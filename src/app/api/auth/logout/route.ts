import { NextRequest, NextResponse } from 'next/server'
import { deleteSession } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refreshToken')?.value

    // 세션 삭제
    if (refreshToken) {
      await deleteSession(refreshToken)
    }

    // 쿠키 삭제
    const response = NextResponse.json({
      success: true,
      message: 'Logout successful',
      timestamp: new Date()
    })

    response.cookies.delete('accessToken')
    response.cookies.delete('refreshToken')

    return response

  } catch (error) {
    console.error('Error logging out user:', error)
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SYSTEM_ERROR',
          message: 'Failed to logout',
          details: process.env.NODE_ENV === 'development' ? error : undefined
        },
        timestamp: new Date()
      },
      { status: 500 }
    )
  }
}