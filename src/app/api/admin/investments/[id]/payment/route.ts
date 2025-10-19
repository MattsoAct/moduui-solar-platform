import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'
import { sendPaymentReceived } from '@/lib/notificationService'
import { formatCurrency } from '@/utils/format'

export async function POST(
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

    const resolvedParams = await params
    const investmentId = resolvedParams.id

    // Get investment with related data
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
      return NextResponse.json(
        { error: 'Investment not found' },
        { status: 404 }
      )
    }

    if (investment.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Investment must be approved before confirming payment' },
        { status: 400 }
      )
    }

    // Update investment status to COMPLETED and mark virtual account as paid
    const [updatedInvestment, updatedVirtualAccount] = await Promise.all([
      prisma.investment.update({
        where: { id: investmentId },
        data: { 
          status: 'COMPLETED',
          paymentConfirmedAt: new Date()
        }
      }),
      investment.virtualAccount ? prisma.virtualAccount.update({
        where: { id: investment.virtualAccount.id },
        data: {
          status: 'PAID',
          paidAt: new Date()
        }
      }) : null
    ])

    // Update project current amount
    await prisma.project.update({
      where: { id: investment.projectId },
      data: {
        currentAmount: {
          increment: investment.totalAmount
        }
      }
    })

    // Send payment confirmation notification
    try {
      await sendPaymentReceived(
        investment.member.user.id,
        investment.member.user.email,
        investment.member.name,
        investment.project.name,
        formatCurrency(Number(investment.totalAmount)),
        (Number(investment.project.expectedReturnRate)).toString(),
        investment.member.user.phoneNumber || undefined
      )
    } catch (notificationError) {
      console.error('Failed to send payment confirmation notification:', notificationError)
      // Don't fail the payment confirmation if notification fails
    }

    return NextResponse.json({
      success: true,
      investment: {
        id: updatedInvestment.id,
        status: updatedInvestment.status,
        paymentConfirmedAt: updatedInvestment.paymentConfirmedAt
      }
    })

  } catch (error) {
    console.error('Error confirming payment:', error)
    return NextResponse.json(
      { error: 'Failed to confirm payment' },
      { status: 500 }
    )
  }
}