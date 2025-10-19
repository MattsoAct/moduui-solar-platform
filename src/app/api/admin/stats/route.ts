import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuth } from '@/lib/auth'

export async function GET(request: NextRequest) {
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

    // Get statistics
    const [
      totalMembers,
      pendingMembers,
      totalInvestments,
      pendingInvestments,
      totalProjects,
      activeProjects,
      investmentSum
    ] = await Promise.all([
      // Total members
      prisma.member.count(),
      
      // Pending members
      prisma.member.count({
        where: { status: 'PENDING' }
      }),
      
      // Total investments
      prisma.investment.count(),
      
      // Pending investments
      prisma.investment.count({
        where: { status: 'PENDING' }
      }),
      
      // Total projects
      prisma.project.count(),
      
      // Active projects
      prisma.project.count({
        where: { status: 'OPERATING' }
      }),
      
      // Total investment amount
      prisma.investment.aggregate({
        _sum: {
          totalAmount: true
        },
        where: {
          status: { in: ['APPROVED', 'COMPLETED'] }
        }
      })
    ])

    // Calculate derived stats
    const totalAmount = Number(investmentSum._sum.totalAmount || 0) / 100000000 // Convert to 억원
    const monthlyDividends = Math.floor(totalAmount * 0.06 / 12 * 10000) // Rough calculation in 만원

    const stats = {
      totalMembers,
      pendingMembers,
      totalInvestments,
      pendingInvestments,
      totalProjects,
      activeProjects,
      totalAmount: Math.floor(totalAmount),
      monthlyDividends
    }

    return NextResponse.json({
      success: true,
      stats
    })

  } catch (error) {
    console.error('Error fetching admin stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}