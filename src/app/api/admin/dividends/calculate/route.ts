import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'
import { dividendCalculator, DividendCalculationInput } from '@/lib/dividendCalculator'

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

    const { year, month, projectPerformance, operatingExpenses, taxRate } = await request.json()

    // Validate input
    if (!year || !month || projectPerformance === undefined || operatingExpenses === undefined || taxRate === undefined) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      )
    }

    // Get all completed investments
    const investments = await prisma.investment.findMany({
      where: {
        status: 'COMPLETED',
        paymentConfirmedAt: {
          not: null
        }
      },
      include: {
        member: {
          include: {
            user: true
          }
        },
        project: true
      }
    })

    if (investments.length === 0) {
      return NextResponse.json(
        { error: 'No completed investments found' },
        { status: 400 }
      )
    }

    // Prepare calculation inputs
    const calculationInputs: DividendCalculationInput[] = investments.map(investment => ({
      investmentId: investment.id,
      investmentAmount: Number(investment.totalAmount),
      expectedReturnRate: Number(investment.project.expectedReturnRate),
      projectPerformance: projectPerformance / 100, // Convert percentage to decimal
      operatingExpenses,
      taxRate,
      calculationPeriod: { year, month }
    }))

    // Calculate dividends
    const bulkCalculation = dividendCalculator.calculateBulkDividends(calculationInputs)

    // Format results for response
    const calculations = bulkCalculation.calculations.map(calc => {
      const investment = investments.find(inv => inv.id === calc.investmentId)!
      return {
        investmentId: calc.investmentId,
        memberName: investment.member.name,
        memberNumber: investment.member.memberNumber,
        projectName: investment.project.name,
        investmentAmount: Number(investment.totalAmount),
        grossDividend: calc.grossDividend,
        taxAmount: calc.taxAmount,
        netDividend: calc.netDividend,
        performanceRatio: calc.performanceRatio
      }
    })

    const summary = {
      period: `${year}-${String(month).padStart(2, '0')}`,
      totalInvestments: bulkCalculation.totalInvestments,
      totalGrossDividend: bulkCalculation.totalGrossDividend,
      totalTaxAmount: bulkCalculation.totalTaxAmount,
      totalNetDividend: bulkCalculation.totalNetDividend,
      calculations
    }

    return NextResponse.json({
      success: true,
      summary
    })

  } catch (error) {
    console.error('Error calculating dividends:', error)
    return NextResponse.json(
      { error: 'Failed to calculate dividends' },
      { status: 500 }
    )
  }
}