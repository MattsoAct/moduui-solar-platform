import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'
import { generateInvestmentCertificate } from '@/lib/documentGenerator'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ investmentId: string }> }
) {
  try {
    // Verify authentication
    const authResult = await verifyAuth(request)
    if (!authResult.success || !authResult.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const resolvedParams = await params
    const investmentId = resolvedParams.investmentId

    // Get investment information
    const investment = await prisma.investment.findUnique({
      where: { id: investmentId },
      include: {
        member: {
          include: {
            user: true
          }
        },
        project: true
      }
    })

    if (!investment) {
      return NextResponse.json(
        { error: 'Investment not found' },
        { status: 404 }
      )
    }

    // Check if user owns this investment
    if (investment.member.userId !== authResult.user.id) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Only generate certificate for completed investments
    if (investment.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Investment must be completed to generate certificate' },
        { status: 400 }
      )
    }

    // Generate certificate number
    const certificateNumber = `CERT-${investment.id.slice(-8).toUpperCase()}-${new Date().getFullYear()}`

    // Generate investment certificate
    const certificateData = {
      certificateNumber,
      memberName: investment.member.name,
      memberNumber: investment.member.memberNumber,
      projectName: investment.project.name,
      projectLocation: investment.project.location,
      investmentAmount: Number(investment.totalAmount),
      investmentDate: investment.investmentDate,
      expectedReturnRate: Number(investment.project.expectedReturnRate),
      investmentPeriod: investment.project.investmentPeriodMonths,
      issuedDate: new Date()
    }

    const pdfBuffer = await generateInvestmentCertificate(certificateData)

    // Return PDF as response
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="investment-certificate-${certificateNumber}.pdf"`,
        'Cache-Control': 'no-cache'
      }
    })

  } catch (error) {
    console.error('Error generating investment certificate:', error)
    return NextResponse.json(
      { error: 'Failed to generate certificate' },
      { status: 500 }
    )
  }
}