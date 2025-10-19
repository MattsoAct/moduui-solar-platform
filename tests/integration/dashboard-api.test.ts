import { NextRequest } from 'next/server'
import { GET as getDashboardHandler } from '@/app/api/dashboard/route'
import { GET as getInvestmentsHandler } from '@/app/api/dashboard/investments/route'
import { GET as getDividendsHandler } from '@/app/api/dashboard/dividends/route'

// Mock dependencies
jest.mock('@/lib/prisma')
jest.mock('@/lib/auth')

describe('Dashboard API Integration Tests', () => {
  const mockAuthToken = 'valid-jwt-token'
  const mockUserId = 'user-123'
  const mockMemberId = 'member-123'

  beforeEach(() => {
    // Mock authentication
    const mockAuth = require('@/lib/auth')
    mockAuth.verifyToken.mockResolvedValue({ userId: mockUserId })

    // Mock user with member
    const mockPrisma = require('@/lib/prisma').prisma
    mockPrisma.user.findUnique.mockResolvedValue({
      id: mockUserId,
      email: 'test@example.com',
      member: {
        id: mockMemberId,
        memberNumber: 'M202401001',
        name: '홍길동',
        status: 'ACTIVE',
        joinDate: new Date('2024-01-15')
      }
    })
  })

  describe('GET /api/dashboard', () => {
    it('should return dashboard overview successfully', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      // Mock dashboard data
      mockPrisma.investment.findMany.mockResolvedValue([
        {
          id: 'inv-1',
          totalAmount: 15000000,
          status: 'ACTIVE',
          project: { name: '태양광 발전소 A' }
        },
        {
          id: 'inv-2',
          totalAmount: 10000000,
          status: 'ACTIVE',
          project: { name: '태양광 발전소 B' }
        }
      ])

      mockPrisma.investment.aggregate.mockResolvedValue({
        _sum: { totalAmount: 25000000 },
        _count: { id: 2 }
      })

      // Mock recent dividends
      mockPrisma.dividend.findMany.mockResolvedValue([
        {
          id: 'div-1',
          amount: 150000,
          paymentDate: new Date('2024-03-15'),
          investment: {
            project: { name: '태양광 발전소 A' }
          }
        }
      ])

      const request = new NextRequest('http://localhost:3000/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDashboardHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.dashboard).toBeDefined()
      expect(data.dashboard.totalInvestment).toBe(25000000)
      expect(data.dashboard.activeInvestments).toBe(2)
      expect(data.dashboard.recentDividends).toHaveLength(1)
    })

    it('should handle member without investments', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      mockPrisma.investment.findMany.mockResolvedValue([])
      mockPrisma.investment.aggregate.mockResolvedValue({
        _sum: { totalAmount: null },
        _count: { id: 0 }
      })
      mockPrisma.dividend.findMany.mockResolvedValue([])

      const request = new NextRequest('http://localhost:3000/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDashboardHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.dashboard.totalInvestment).toBe(0)
      expect(data.dashboard.activeInvestments).toBe(0)
      expect(data.dashboard.recentDividends).toHaveLength(0)
    })

    it('should calculate performance metrics correctly', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      mockPrisma.investment.findMany.mockResolvedValue([
        {
          id: 'inv-1',
          totalAmount: 10000000,
          status: 'ACTIVE',
          investmentDate: new Date('2024-01-01'),
          project: { 
            name: '태양광 발전소 A',
            expectedReturn: 0.06
          }
        }
      ])

      mockPrisma.investment.aggregate.mockResolvedValue({
        _sum: { totalAmount: 10000000 },
        _count: { id: 1 }
      })

      mockPrisma.dividend.aggregate.mockResolvedValue({
        _sum: { amount: 300000 } // 3% return so far
      })

      const request = new NextRequest('http://localhost:3000/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDashboardHandler(request)
      const data = await response.json()

      expect(data.dashboard.totalDividends).toBe(300000)
      expect(data.dashboard.currentReturn).toBeCloseTo(0.03, 2) // 3%
    })
  })

  describe('GET /api/dashboard/investments', () => {
    it('should return investment history with pagination', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      mockPrisma.investment.findMany.mockResolvedValue([
        {
          id: 'inv-1',
          contributionAmount: 5000000,
          loanAmount: 10000000,
          totalAmount: 15000000,
          status: 'ACTIVE',
          investmentDate: new Date('2024-02-01'),
          project: {
            id: 'proj-1',
            name: '태양광 발전소 A',
            location: '경기도 안산시',
            expectedReturn: 0.06
          },
          virtualAccount: {
            accountNumber: '1234567890123456',
            bankName: 'KB국민은행'
          }
        }
      ])

      mockPrisma.investment.count.mockResolvedValue(1)

      const request = new NextRequest('http://localhost:3000/api/dashboard/investments?page=1&limit=10', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getInvestmentsHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.investments).toHaveLength(1)
      expect(data.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1
      })
    })

    it('should filter investments by status', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      const request = new NextRequest('http://localhost:3000/api/dashboard/investments?status=ACTIVE', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      await getInvestmentsHandler(request)

      expect(mockPrisma.investment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: 'ACTIVE'
          })
        })
      )
    })

    it('should sort investments by date', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      const request = new NextRequest('http://localhost:3000/api/dashboard/investments?sortBy=date&sortOrder=desc', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      await getInvestmentsHandler(request)

      expect(mockPrisma.investment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          orderBy: { investmentDate: 'desc' }
        })
      )
    })
  })

  describe('GET /api/dashboard/dividends', () => {
    it('should return dividend history', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      mockPrisma.dividend.findMany.mockResolvedValue([
        {
          id: 'div-1',
          amount: 150000,
          paymentDate: new Date('2024-03-15'),
          status: 'PAID',
          investment: {
            id: 'inv-1',
            project: {
              name: '태양광 발전소 A'
            }
          }
        },
        {
          id: 'div-2',
          amount: 100000,
          paymentDate: new Date('2024-02-15'),
          status: 'PAID',
          investment: {
            id: 'inv-2',
            project: {
              name: '태양광 발전소 B'
            }
          }
        }
      ])

      mockPrisma.dividend.aggregate.mockResolvedValue({
        _sum: { amount: 250000 }
      })

      const request = new NextRequest('http://localhost:3000/api/dashboard/dividends', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDividendsHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.dividends).toHaveLength(2)
      expect(data.summary.totalDividends).toBe(250000)
    })

    it('should filter dividends by date range', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      const request = new NextRequest(
        'http://localhost:3000/api/dashboard/dividends?startDate=2024-01-01&endDate=2024-12-31',
        {
          headers: {
            'Authorization': `Bearer ${mockAuthToken}`
          }
        }
      )

      await getDividendsHandler(request)

      expect(mockPrisma.dividend.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            paymentDate: {
              gte: new Date('2024-01-01'),
              lte: new Date('2024-12-31')
            }
          })
        })
      )
    })

    it('should group dividends by month', async () => {
      const mockPrisma = require('@/lib/prisma').prisma

      mockPrisma.dividend.findMany.mockResolvedValue([
        {
          id: 'div-1',
          amount: 150000,
          paymentDate: new Date('2024-03-15'),
          status: 'PAID'
        },
        {
          id: 'div-2',
          amount: 100000,
          paymentDate: new Date('2024-03-20'),
          status: 'PAID'
        },
        {
          id: 'div-3',
          amount: 120000,
          paymentDate: new Date('2024-02-15'),
          status: 'PAID'
        }
      ])

      const request = new NextRequest('http://localhost:3000/api/dashboard/dividends?groupBy=month', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDividendsHandler(request)
      const data = await response.json()

      expect(data.groupedDividends).toBeDefined()
      expect(data.groupedDividends['2024-03']).toBe(250000) // March total
      expect(data.groupedDividends['2024-02']).toBe(120000) // February total
    })
  })

  describe('Error handling', () => {
    it('should handle invalid authentication token', async () => {
      const mockAuth = require('@/lib/auth')
      mockAuth.verifyToken.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/dashboard', {
        headers: {
          'Authorization': 'Bearer invalid-token'
        }
      })

      const response = await getDashboardHandler(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('UNAUTHORIZED')
    })

    it('should handle missing member data', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      mockPrisma.user.findUnique.mockResolvedValue({
        id: mockUserId,
        member: null // No member associated
      })

      const request = new NextRequest('http://localhost:3000/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDashboardHandler(request)
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('MEMBER_NOT_FOUND')
    })

    it('should handle database errors gracefully', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      mockPrisma.investment.findMany.mockRejectedValue(
        new Error('Database connection failed')
      )

      const request = new NextRequest('http://localhost:3000/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await getDashboardHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('DATABASE_ERROR')
    })
  })
})