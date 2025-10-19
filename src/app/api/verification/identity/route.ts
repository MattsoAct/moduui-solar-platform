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

    // Check if user is already verified
    if (authResult.user.isVerified) {
      return NextResponse.json(
        { error: 'User is already verified' },
        { status: 400 }
      )
    }

    const { name, residentNumber, phoneNumber, carrier } = await request.json()

    // Validate required fields
    if (!name || !residentNumber || !phoneNumber || !carrier) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Perform identity verification
    const verificationResult = await verificationService.verifyIdentity({
      name,
      residentNumber,
      phoneNumber,
      carrier
    })

    if (!verificationResult.success) {
      return NextResponse.json(
        { error: verificationResult.error },
        { status: 400 }
      )
    }

    // Store verification data in session or temporary storage
    // In production, you might want to store this in a secure session or database
    console.log('Identity verification successful:', {
      userId: authResult.user.id,
      verificationId: verificationResult.verificationId,
      name: verificationResult.data?.name
    })

    return NextResponse.json({
      success: true,
      verificationId: verificationResult.verificationId,
      message: 'Identity verification completed'
    })

  } catch (error) {
    console.error('Identity verification error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}