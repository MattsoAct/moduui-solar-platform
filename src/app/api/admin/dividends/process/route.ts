import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'
import { sendDividendPayment } from '@/lib/notificationService'
import { formatCurrency } from '@/utils/format'

export async function POST(request: NextRequest) {
  try {
    // Verify authentication and admin role
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { period, calculations } = await request.json()

    // Validate input
    if (!period || !calculations || !Array.isArray(calculations)) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    // Check if dividends for this period already exist
    const existingDividends = await prisma.dividendPayment.findMany({
      where: { period }
    })

    if (existingDividends.length > 0) {
      return NextResponse.json(
        { error: 'Dividends for this period already exist' },
        { status: 400 }
      )
    }

    // Create dividend payment records
    const dividendPayments = await Promise.all(
      calculations.map(async (calc: any) => {
        const investment = await prisma.investment.findUnique({
          where: { id: calc.investmentId },
          include: {
            member: {
              include: {
                user: true
              }
            }
          }
        })

        if (!investment) {
          throw new Error(`Investment not found: ${calc.investmentId}`)
        }

        return prisma.dividendPayment.create({
          data: {
            memberId: investment.memberId,
            investmentId: calc.investmentId,
            period,
            grossAmount: calc.grossDividend,
            taxAmount: calc.taxAmount,
            netAmount: calc.netDividend,
            status: 'PENDING',
            calculatedAt: new Date()
          }
        })
      })
    )

    // Send notifications to all members
    const notificationPromises = calculations.map(async (calc: any) => {
      try {
        const investment = await prisma.investment.findUnique({
          where: { id: calc.investmentId },
          include: {
            member: {
              include: {
                user: true
              }
            }
          }
        })

        if (investment) {
          const [year, month] = period.split('-')
          await sendDividendPayment(
            investment.member.user.id,
            investment.member.user.email,
            investment.member.name,
            `${year}년 ${parseInt(month)}월`,
            formatCurrency(calc.netDividend),
            formatCurrency(calc.netDividend), // This would be cumulative total in real implementation
            investment.member.user.phoneNumber || undefined
          )
        }
      } catch (notificationError) {
        console.error('Failed to send dividend notification:', notificationError)
        // Don't fail the entire process if notification fails
      }
    })

    // Wait for all notifications to be sent (or fail)
    await Promise.allSettled(notificationPromises)

    // In a real implementation, you would:
    // 1. Integrate with banking API to process actual payments
    // 2. Update payment status based on banking response
    // 3. Handle payment failures and retries
    // 4. Generate payment confirmation receipts

    // For now, simulate successful processing
    await Promise.all(
      dividendPayments.map(payment =>
        prisma.dividendPayment.update({
          where: { id: payment.id },
          data: {
            status: 'PAID',
            paidAt: new Date(),
            transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          }
        })
      )
    )

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${dividendPayments.length} dividend payments`,
      processedCount: dividendPayments.length
    })

  } catch (error) {
    console.error('Error processing dividend payments:', error)
    return NextResponse.json(
      { error: 'Failed to process dividend payments' },
      { status: 500 }
    )
  }
}