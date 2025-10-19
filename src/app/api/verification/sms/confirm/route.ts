import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'
import { verificationService } from '@/lib/verification'
import { sendIdentityVerificationRequired } from '@/lib/notificationService'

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

    const { verificationId, code } = await request.json()

    // Validate required fields
    if (!verificationId || !code) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Confirm SMS verification
    const confirmResult = await verificationService.confirmSMSVerification({
      verificationId,
      code
    })

    if (!confirmResult.success) {
      return NextResponse.json(
        { error: confirmResult.error },
        { status: 400 }
      )
    }

    // Update user verification status
    const updatedUser = await prisma.user.update({
      where: { id: authResult.user.id },
      data: { 
        isVerified: true,
        verifiedAt: new Date()
      },
      include: {
        member: true
      }
    })

    // If user has member record, update member status to ACTIVE
    if (updatedUser.member) {
      await prisma.member.update({
        where: { id: updatedUser.member.id },
        data: { 
          status: 'ACTIVE',
          approvedAt: new Date()
        }
      })
    }

    // Send verification completion notification
    try {
      if (updatedUser.member) {
        // User is now verified and can start investing
        console.log(`User ${updatedUser.email} verification completed`)
      }
    } catch (notificationError) {
      console.error('Failed to send verification completion notification:', notificationError)
      // Don't fail the verification if notification fails
    }

    return NextResponse.json({
      success: true,
      message: 'Verification completed successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        isVerified: updatedUser.isVerified,
        verifiedAt: updatedUser.verifiedAt
      }
    })

  } catch (error) {
    console.error('SMS verification confirmation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}