import { 
  generateMemberCertificate, 
  generateInvestmentCertificate,
  generateDividendStatement,
  validateDocumentData 
} from '@/lib/documentGenerator'

// Mock PDF generation
jest.mock('puppeteer', () => ({
  launch: jest.fn(() => ({
    newPage: jest.fn(() => ({
      setContent: jest.fn(),
      pdf: jest.fn(() => Buffer.from('mock-pdf-content')),
      close: jest.fn()
    })),
    close: jest.fn()
  }))
}))

describe('Document Generator', () => {
  const mockMember = {
    id: 'member-1',
    memberNumber: 'M202401001',
    name: '홍길동',
    joinDate: new Date('2024-01-15'),
    address: {
      street: '서울시 강남구 테헤란로 123',
      city: '서울시',
      zipCode: '06142'
    }
  }

  const mockInvestment = {
    id: 'investment-1',
    memberNumber: 'M202401001',
    projectName: '안산 태양광 발전소 A',
    contributionAmount: 5000000,
    loanAmount: 10000000,
    totalAmount: 15000000,
    investmentDate: new Date('2024-02-01'),
    status: 'ACTIVE'
  }

  describe('generateMemberCertificate', () => {
    it('should generate member certificate successfully', async () => {
      const certificate = await generateMemberCertificate(mockMember)
      
      expect(certificate).toBeDefined()
      expect(certificate.buffer).toBeInstanceOf(Buffer)
      expect(certificate.filename).toContain('member-certificate')
      expect(certificate.filename).toContain(mockMember.memberNumber)
    })

    it('should include all required member information', async () => {
      const certificate = await generateMemberCertificate(mockMember)
      
      // PDF 내용 검증은 실제로는 더 복잡하지만, 여기서는 기본 구조만 확인
      expect(certificate.metadata).toEqual(
        expect.objectContaining({
          memberNumber: mockMember.memberNumber,
          memberName: mockMember.name,
          issueDate: expect.any(Date)
        })
      )
    })

    it('should handle missing optional fields', async () => {
      const memberWithoutAddress = {
        ...mockMember,
        address: null
      }
      
      const certificate = await generateMemberCertificate(memberWithoutAddress)
      expect(certificate).toBeDefined()
    })

    it('should generate unique filenames', async () => {
      const cert1 = await generateMemberCertificate(mockMember)
      const cert2 = await generateMemberCertificate(mockMember)
      
      expect(cert1.filename).not.toBe(cert2.filename)
    })
  })

  describe('generateInvestmentCertificate', () => {
    it('should generate investment certificate successfully', async () => {
      const certificate = await generateInvestmentCertificate(mockInvestment)
      
      expect(certificate).toBeDefined()
      expect(certificate.buffer).toBeInstanceOf(Buffer)
      expect(certificate.filename).toContain('investment-certificate')
    })

    it('should include investment details', async () => {
      const certificate = await generateInvestmentCertificate(mockInvestment)
      
      expect(certificate.metadata).toEqual(
        expect.objectContaining({
          investmentId: mockInvestment.id,
          memberNumber: mockInvestment.memberNumber,
          projectName: mockInvestment.projectName,
          totalAmount: mockInvestment.totalAmount
        })
      )
    })

    it('should format amounts correctly', async () => {
      const certificate = await generateInvestmentCertificate(mockInvestment)
      
      expect(certificate.metadata.formattedAmount).toBe('15,000,000원')
    })

    it('should handle different investment statuses', async () => {
      const completedInvestment = { ...mockInvestment, status: 'COMPLETED' }
      const certificate = await generateInvestmentCertificate(completedInvestment)
      
      expect(certificate.metadata.status).toBe('COMPLETED')
    })
  })

  describe('generateDividendStatement', () => {
    const mockDividendData = {
      memberId: 'member-1',
      memberNumber: 'M202401001',
      memberName: '홍길동',
      period: {
        start: new Date('2024-01-01'),
        end: new Date('2024-12-31')
      },
      dividends: [
        {
          projectName: '안산 태양광 발전소 A',
          investmentAmount: 15000000,
          dividendAmount: 900000,
          paymentDate: new Date('2024-03-15')
        },
        {
          projectName: '천안 태양광 발전소 B',
          investmentAmount: 10000000,
          dividendAmount: 650000,
          paymentDate: new Date('2024-03-15')
        }
      ],
      totalDividend: 1550000,
      totalInvestment: 25000000
    }

    it('should generate dividend statement successfully', async () => {
      const statement = await generateDividendStatement(mockDividendData)
      
      expect(statement).toBeDefined()
      expect(statement.buffer).toBeInstanceOf(Buffer)
      expect(statement.filename).toContain('dividend-statement')
    })

    it('should calculate totals correctly', async () => {
      const statement = await generateDividendStatement(mockDividendData)
      
      expect(statement.metadata.totalDividend).toBe(1550000)
      expect(statement.metadata.totalInvestment).toBe(25000000)
      expect(statement.metadata.returnRate).toBeCloseTo(0.062, 3) // 6.2%
    })

    it('should handle empty dividend list', async () => {
      const emptyDividendData = {
        ...mockDividendData,
        dividends: [],
        totalDividend: 0
      }
      
      const statement = await generateDividendStatement(emptyDividendData)
      expect(statement.metadata.totalDividend).toBe(0)
    })

    it('should format dates correctly', async () => {
      const statement = await generateDividendStatement(mockDividendData)
      
      expect(statement.metadata.formattedPeriod).toBe('2024년 1월 1일 ~ 2024년 12월 31일')
    })
  })

  describe('validateDocumentData', () => {
    it('should validate member certificate data', () => {
      const isValid = validateDocumentData('member', mockMember)
      expect(isValid).toBe(true)
    })

    it('should validate investment certificate data', () => {
      const isValid = validateDocumentData('investment', mockInvestment)
      expect(isValid).toBe(true)
    })

    it('should reject invalid member data', () => {
      const invalidMember = { ...mockMember, memberNumber: '' }
      const isValid = validateDocumentData('member', invalidMember)
      expect(isValid).toBe(false)
    })

    it('should reject invalid investment data', () => {
      const invalidInvestment = { ...mockInvestment, totalAmount: -1000 }
      const isValid = validateDocumentData('investment', invalidInvestment)
      expect(isValid).toBe(false)
    })

    it('should handle missing required fields', () => {
      const incompleteMember = { id: 'member-1' }
      const isValid = validateDocumentData('member', incompleteMember)
      expect(isValid).toBe(false)
    })
  })

  describe('Error handling', () => {
    it('should handle PDF generation errors', async () => {
      // Mock PDF generation failure
      const puppeteer = require('puppeteer')
      puppeteer.launch.mockRejectedValueOnce(new Error('PDF generation failed'))
      
      await expect(generateMemberCertificate(mockMember)).rejects.toThrow('PDF generation failed')
    })

    it('should handle invalid template data', async () => {
      const invalidMember = null
      
      await expect(generateMemberCertificate(invalidMember)).rejects.toThrow()
    })

    it('should validate required fields before generation', async () => {
      const memberWithoutName = { ...mockMember, name: '' }
      
      await expect(generateMemberCertificate(memberWithoutName)).rejects.toThrow()
    })
  })

  describe('Performance tests', () => {
    it('should generate certificate within reasonable time', async () => {
      const startTime = Date.now()
      await generateMemberCertificate(mockMember)
      const endTime = Date.now()
      
      expect(endTime - startTime).toBeLessThan(5000) // 5초 이내
    })

    it('should handle concurrent certificate generation', async () => {
      const promises = Array(5).fill(null).map(() => 
        generateMemberCertificate(mockMember)
      )
      
      const results = await Promise.all(promises)
      expect(results).toHaveLength(5)
      results.forEach(result => {
        expect(result.buffer).toBeInstanceOf(Buffer)
      })
    })
  })
})