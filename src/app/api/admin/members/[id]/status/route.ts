import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'
import { notificationService } from '@/lib/notificationService'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify authentication and admin role
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // In production, check admin role
    // if (authResult.user.role !== 'ADMIN') {
    //   return NextResponse.json(
    //     { error: 'Admin access required' },
    //     { status: 403 }
    //   )
    // }

    const { status } = await request.json()
    const resolvedParams = await params
    const memberId = resolvedParams.id

    // Validate status
    if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      )
    }

    // Get member with user data
    const member = await prisma.member.findUnique({
      where: { id: memberId },
      include: {
        user: true
      }
    })

    if (!member) {
      return NextResponse.json(
        { error: 'Member not found' },
        { status: 404 }
      )
    }

    // Update member status
    const updatedMember = await prisma.member.update({
      where: { id: memberId },
      data: { 
        status,
        approvedAt: status === 'ACTIVE' ? new Date() : null
      },
      include: {
        user: true
      }
    })

    // Send notification based on status change
    try {
      if (status === 'ACTIVE' && member.status === 'PENDING') {
        // Member approved - send welcome notification
        await notificationService.sendNotification({
          userId: member.user.id,
          email: member.user.email,
          phone: member.user.phoneNumber || undefined,
          templateId: 'welcome',
          variables: {
            name: member.name,
            dashboardUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`
          },
          priority: 'high',
          channels: member.user.phoneNumber ? ['email', 'sms'] : ['email']
        })
      } else if (status === 'SUSPENDED') {
        // Member suspended - send notification (you'd need to create this template)
        console.log(`Member ${member.name} has been suspended`)
      }
    } catch (notificationError) {
      console.error('Failed to send status change notification:', notificationError)
      // Don't fail the status update if notification fails
    }

    return NextResponse.json({
      success: true,
      member: {
        id: updatedMember.id,
        status: updatedMember.status,
        approvedAt: updatedMember.approvedAt
      }
    })

  } catch (error) {
    console.error('Error updating member status:', error)
    return NextResponse.json(
      { error: 'Failed to update member status' },
      { status: 500 }
    )
  }
}