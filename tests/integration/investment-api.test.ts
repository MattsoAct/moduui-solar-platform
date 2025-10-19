import { NextRequest } from 'next/server'
import { POST as createInvestmentHandler } from '@/app/api/investments/route'

// Mock dependencies
jest.mock('@/lib/prisma')
jest.mock('@/lib/auth')
jest.mock('@/lib/paymentGateway')

describe('Investment API Integration Tests', () => {
  const mockAuthToken = 'valid-jwt-token'
  const mockUserId = 'user-123'
  const mockMemberId = 'member-123'

  beforeEach(() => {
    // Mock authentication
    const mockAuth = require('@/lib/auth')
    mockAuth.verifyToken.mockResolvedValue({ userId: mockUserId })

    // Mock Prisma
    const mockPrisma = require('@/lib/prisma').prisma
    mockPrisma.user.findUnique.mockResolvedValue({
      id: mockUserId,
      member: {
        id: mockMemberId,
        memberNumber: 'M202401001',
        status: 'ACTIVE'
      }
    })
  })

  describe('POST /api/investments', () => {
    const validInvestmentData = {
      projectId: 'project-123',
      contributionAmount: 5000000,
      loanAmount: 10000000,
      agreeToTerms: true
    }

    it('should create investment successfully', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      // Mock project exists and is recruiting
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        name: '태양광 발전소 A',
        status: 'RECRUITING',
        targetAmount: 1000000000,
        currentAmount: 500000000,
        minInvestment: 1000000,
        maxInvestment: 50000000
      })

      // Mock investment creation
      mockPrisma.investment.create.mockResolvedValue({
        id: 'investment-123',
        memberId: mockMemberId,
        projectId: 'project-123',
        contributionAmount: 5000000,
        loanAmount: 10000000,
        totalAmount: 15000000,
        status: 'PENDING'
      })

      // Mock virtual account creation
      const mockPaymentGateway = require('@/lib/paymentGateway')
      mockPaymentGateway.createVirtualAccount.mockResolvedValue({
        accountNumber: '1234567890123456',
        bankCode: '004',
        bankName: 'KB국민은행',
        expiryDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
      })

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(validInvestmentData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.investment).toBeDefined()
      expect(data.virtualAccount).toBeDefined()
      expect(data.investment.totalAmount).toBe(15000000)
    })

    it('should reject investment when project not recruiting', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        status: 'FUNDED' // Not recruiting
      })

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(validInvestmentData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('PROJECT_NOT_RECRUITING')
    })

    it('should reject investment below minimum amount', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        status: 'RECRUITING',
        minInvestment: 1000000,
        maxInvestment: 50000000
      })

      const lowAmountData = {
        ...validInvestmentData,
        contributionAmount: 500000,
        loanAmount: 0
      }

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(lowAmountData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('INVESTMENT_AMOUNT_TOO_LOW')
    })

    it('should reject investment above maximum amount', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        status: 'RECRUITING',
        minInvestment: 1000000,
        maxInvestment: 50000000
      })

      const highAmountData = {
        ...validInvestmentData,
        contributionAmount: 30000000,
        loanAmount: 30000000 // Total: 60M, above 50M limit
      }

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(highAmountData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('INVESTMENT_AMOUNT_TOO_HIGH')
    })

    it('should reject investment when project funding would exceed target', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        status: 'RECRUITING',
        targetAmount: 1000000000,
        currentAmount: 990000000, // Only 10M left
        minInvestment: 1000000,
        maxInvestment: 50000000
      })

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(validInvestmentData), // 15M investment
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('INVESTMENT_EXCEEDS_TARGET')
    })

    it('should reject investment without terms agreement', async () => {
      const noTermsData = {
        ...validInvestmentData,
        agreeToTerms: false
      }

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(noTermsData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('TERMS_NOT_AGREED')
    })

    it('should handle virtual account creation failure', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        status: 'RECRUITING',
        targetAmount: 1000000000,
        currentAmount: 500000000,
        minInvestment: 1000000,
        maxInvestment: 50000000
      })

      mockPrisma.investment.create.mockResolvedValue({
        id: 'investment-123',
        status: 'PENDING'
      })

      // Mock virtual account creation failure
      const mockPaymentGateway = require('@/lib/paymentGateway')
      mockPaymentGateway.createVirtualAccount.mockRejectedValue(
        new Error('Payment gateway error')
      )

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(validInvestmentData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('VIRTUAL_ACCOUNT_CREATION_FAILED')
    })

    it('should reject investment from inactive member', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.user.findUnique.mockResolvedValue({
        id: mockUserId,
        member: {
          id: mockMemberId,
          status: 'INACTIVE'
        }
      })

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(validInvestmentData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(403)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('MEMBER_NOT_ACTIVE')
    })

    it('should validate input data format', async () => {
      const invalidData = {
        projectId: '', // Empty project ID
        contributionAmount: 'invalid', // Non-numeric
        loanAmount: -1000, // Negative amount
        agreeToTerms: 'yes' // Non-boolean
      }

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(invalidData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('VALIDATION_ERROR')
    })

    it('should handle database transaction failure', async () => {
      const mockPrisma = require('@/lib/prisma').prisma
      
      mockPrisma.project.findUnique.mockResolvedValue({
        id: 'project-123',
        status: 'RECRUITING',
        targetAmount: 1000000000,
        currentAmount: 500000000,
        minInvestment: 1000000,
        maxInvestment: 50000000
      })

      // Mock database transaction failure
      mockPrisma.investment.create.mockRejectedValue(
        new Error('Database connection failed')
      )

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(validInvestmentData),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${mockAuthToken}`
        }
      })

      const response = await createInvestmentHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('DATABASE_ERROR')
    })
  })
})