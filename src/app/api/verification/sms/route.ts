import { NextRequest, NextResponse } from 'next/server'
import { verifyAuth } from '@/lib/auth'
import { verificationService } from '@/lib/verification'

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { phoneNumber, purpose } = await request.json()

    // Validate required fields
    if (!phoneNumber || !purpose) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate purpose
    if (!['REGISTRATION', 'LOGIN', 'INVESTMENT'].includes(purpose)) {
      return NextResponse.json(
        { error: 'Invalid purpose' },
        { status: 400 }
      )
    }

    // Send SMS verification
    const smsResult = await verificationService.sendSMSVerification({
      phoneNumber,
      purpose
    })

    if (!smsResult.success) {
      return NextResponse.json(
        { error: smsResult.error },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      verificationId: smsResult.verificationId,
      expiresAt: smsResult.expiresAt,
      message: 'SMS verification code sent'
    })

  } catch (error) {
    console.error('SMS verification error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}