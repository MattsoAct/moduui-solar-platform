import { 
  calculateDividend, 
  calculateAnnualReturn, 
  calculateProjectReturn,
  calculateMemberDividend 
} from '@/lib/dividendCalculator'

describe('Dividend Calculator', () => {
  const mockProject = {
    id: 'project-1',
    targetAmount: 1000000000, // 10억원
    currentAmount: 1000000000,
    expectedReturn: 0.06, // 6%
    capacity: 1000, // 1MW
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  }

  const mockInvestment = {
    id: 'investment-1',
    contributionAmount: 10000000, // 1천만원
    loanAmount: 20000000, // 2천만원
    totalAmount: 30000000, // 3천만원
    investmentDate: new Date('2024-01-01')
  }

  describe('calculateDividend', () => {
    it('should calculate dividend correctly for basic case', () => {
      const dividend = calculateDividend(mockInvestment, mockProject, 12) // 12개월
      
      expect(dividend.totalDividend).toBeGreaterThan(0)
      expect(dividend.contributionDividend).toBeGreaterThan(0)
      expect(dividend.loanDividend).toBeGreaterThan(0)
      expect(dividend.totalDividend).toBe(
        dividend.contributionDividend + dividend.loanDividend
      )
    })

    it('should calculate pro-rata dividend based on investment amount', () => {
      const smallInvestment = { ...mockInvestment, totalAmount: 10000000 }
      const largeInvestment = { ...mockInvestment, totalAmount: 50000000 }
      
      const smallDividend = calculateDividend(smallInvestment, mockProject, 12)
      const largeDividend = calculateDividend(largeInvestment, mockProject, 12)
      
      expect(largeDividend.totalDividend).toBeGreaterThan(smallDividend.totalDividend)
      expect(largeDividend.totalDividend / smallDividend.totalDividend).toBeCloseTo(5, 1)
    })

    it('should handle partial year calculations', () => {
      const fullYearDividend = calculateDividend(mockInvestment, mockProject, 12)
      const halfYearDividend = calculateDividend(mockInvestment, mockProject, 6)
      
      expect(halfYearDividend.totalDividend).toBeCloseTo(
        fullYearDividend.totalDividend / 2, 
        -2 // 백원 단위까지 허용
      )
    })

    it('should return zero for zero investment', () => {
      const zeroInvestment = { ...mockInvestment, totalAmount: 0 }
      const dividend = calculateDividend(zeroInvestment, mockProject, 12)
      
      expect(dividend.totalDividend).toBe(0)
      expect(dividend.contributionDividend).toBe(0)
      expect(dividend.loanDividend).toBe(0)
    })
  })

  describe('calculateAnnualReturn', () => {
    it('should calculate annual return correctly', () => {
      const annualReturn = calculateAnnualReturn(mockInvestment, mockProject)
      
      expect(annualReturn.totalReturn).toBeGreaterThan(0)
      expect(annualReturn.returnRate).toBeCloseTo(mockProject.expectedReturn, 2)
    })

    it('should handle different return rates', () => {
      const highReturnProject = { ...mockProject, expectedReturn: 0.08 }
      const lowReturnProject = { ...mockProject, expectedReturn: 0.04 }
      
      const highReturn = calculateAnnualReturn(mockInvestment, highReturnProject)
      const lowReturn = calculateAnnualReturn(mockInvestment, lowReturnProject)
      
      expect(highReturn.totalReturn).toBeGreaterThan(lowReturn.totalReturn)
    })
  })

  describe('calculateProjectReturn', () => {
    it('should calculate project-level returns', () => {
      const projectReturn = calculateProjectReturn(mockProject, 12)
      
      expect(projectReturn.totalGenerated).toBeGreaterThan(0)
      expect(projectReturn.totalReturn).toBeGreaterThan(0)
      expect(projectReturn.returnRate).toBeCloseTo(mockProject.expectedReturn, 2)
    })

    it('should scale with project capacity', () => {
      const smallProject = { ...mockProject, capacity: 500 }
      const largeProject = { ...mockProject, capacity: 2000 }
      
      const smallReturn = calculateProjectReturn(smallProject, 12)
      const largeReturn = calculateProjectReturn(largeProject, 12)
      
      expect(largeReturn.totalGenerated).toBeGreaterThan(smallReturn.totalGenerated)
    })
  })

  describe('calculateMemberDividend', () => {
    const mockMemberInvestments = [
      { ...mockInvestment, id: 'inv-1', totalAmount: 10000000 },
      { ...mockInvestment, id: 'inv-2', totalAmount: 20000000 },
      { ...mockInvestment, id: 'inv-3', totalAmount: 15000000 }
    ]

    it('should calculate total member dividend across investments', () => {
      const memberDividend = calculateMemberDividend(
        mockMemberInvestments, 
        [mockProject], 
        12
      )
      
      expect(memberDividend.totalDividend).toBeGreaterThan(0)
      expect(memberDividend.investments).toHaveLength(3)
      
      const sumOfIndividual = memberDividend.investments.reduce(
        (sum, inv) => sum + inv.dividend, 
        0
      )
      expect(memberDividend.totalDividend).toBeCloseTo(sumOfIndividual, -2)
    })

    it('should handle multiple projects', () => {
      const project2 = { ...mockProject, id: 'project-2', expectedReturn: 0.07 }
      const investments2 = mockMemberInvestments.map(inv => ({
        ...inv,
        projectId: 'project-2'
      }))
      
      const allInvestments = [...mockMemberInvestments, ...investments2]
      const memberDividend = calculateMemberDividend(
        allInvestments,
        [mockProject, project2],
        12
      )
      
      expect(memberDividend.investments).toHaveLength(6)
      expect(memberDividend.totalDividend).toBeGreaterThan(0)
    })
  })

  describe('Edge cases and error handling', () => {
    it('should handle negative months', () => {
      expect(() => calculateDividend(mockInvestment, mockProject, -1)).toThrow()
    })

    it('should handle zero capacity project', () => {
      const zeroCapacityProject = { ...mockProject, capacity: 0 }
      const dividend = calculateDividend(mockInvestment, zeroCapacityProject, 12)
      
      expect(dividend.totalDividend).toBe(0)
    })

    it('should handle future investment dates', () => {
      const futureInvestment = {
        ...mockInvestment,
        investmentDate: new Date('2025-01-01')
      }
      
      const dividend = calculateDividend(futureInvestment, mockProject, 12)
      expect(dividend.totalDividend).toBeGreaterThanOrEqual(0)
    })

    it('should handle very small investment amounts', () => {
      const smallInvestment = { ...mockInvestment, totalAmount: 1000 }
      const dividend = calculateDividend(smallInvestment, mockProject, 12)
      
      expect(dividend.totalDividend).toBeGreaterThanOrEqual(0)
    })
  })
})