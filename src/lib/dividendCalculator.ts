// Dividend Calculation Service
// This service calculates and manages dividend payments for investments

import { formatCurrency } from '@/utils/format'

export interface DividendCalculationInput {
  investmentId: string
  investmentAmount: number
  expectedReturnRate: number
  projectPerformance: number // Actual performance vs expected (0.8 = 80% of expected)
  operatingExpenses: number
  taxRate: number
  calculationPeriod: {
    year: number
    month: number
  }
}

export interface DividendCalculationResult {
  investmentId: string
  period: string
  grossDividend: number
  operatingExpenseDeduction: number
  taxableAmount: number
  taxAmount: number
  netDividend: number
  performanceRatio: number
  calculatedAt: Date
}

export interface BulkDividendCalculation {
  period: string
  totalInvestments: number
  totalGrossDividend: number
  totalTaxAmount: number
  totalNetDividend: number
  calculations: DividendCalculationResult[]
}

export interface DividendPaymentRecord {
  id: string
  memberId: string
  investmentId: string
  period: string
  amount: number
  taxAmount: number
  netAmount: number
  paymentDate: Date
  status: 'PENDING' | 'PAID' | 'FAILED'
  bankAccount?: string
  transactionId?: string
}

class DividendCalculator {
  // Calculate monthly dividend for a single investment
  calculateMonthlyDividend(input: DividendCalculationInput): DividendCalculationResult {
    const {
      investmentId,
      investmentAmount,
      expectedReturnRate,
      projectPerformance,
      operatingExpenses,
      taxRate,
      calculationPeriod
    } = input

    // Calculate base monthly return
    const monthlyReturnRate = expectedReturnRate / 100 / 12
    const baseMonthlyReturn = investmentAmount * monthlyReturnRate

    // Apply project performance factor
    const performanceAdjustedReturn = baseMonthlyReturn * projectPerformance

    // Deduct operating expenses (proportional to investment amount)
    const expenseDeduction = operatingExpenses * (investmentAmount / 1000000) // Per million won
    const grossDividend = Math.max(0, performanceAdjustedReturn - expenseDeduction)

    // Calculate tax
    const taxableAmount = grossDividend
    const taxAmount = taxableAmount * (taxRate / 100)
    const netDividend = grossDividend - taxAmount

    const period = `${calculationPeriod.year}-${String(calculationPeriod.month).padStart(2, '0')}`

    return {
      investmentId,
      period,
      grossDividend: Math.round(grossDividend),
      operatingExpenseDeduction: Math.round(expenseDeduction),
      taxableAmount: Math.round(taxableAmount),
      taxAmount: Math.round(taxAmount),
      netDividend: Math.round(netDividend),
      performanceRatio: projectPerformance,
      calculatedAt: new Date()
    }
  }

  // Calculate dividends for multiple investments (bulk calculation)
  calculateBulkDividends(inputs: DividendCalculationInput[]): BulkDividendCalculation {
    const calculations = inputs.map(input => this.calculateMonthlyDividend(input))
    
    const period = calculations[0]?.period || ''
    const totalInvestments = calculations.length
    const totalGrossDividend = calculations.reduce((sum, calc) => sum + calc.grossDividend, 0)
    const totalTaxAmount = calculations.reduce((sum, calc) => sum + calc.taxAmount, 0)
    const totalNetDividend = calculations.reduce((sum, calc) => sum + calc.netDividend, 0)

    return {
      period,
      totalInvestments,
      totalGrossDividend,
      totalTaxAmount,
      totalNetDividend,
      calculations
    }
  }

  // Generate dividend payment summary
  generatePaymentSummary(calculation: DividendCalculationResult): string {
    return `
배당금 계산 요약 (${calculation.period})

투자 ID: ${calculation.investmentId}
기준 배당금: ${formatCurrency(calculation.grossDividend)}
운영비 차감: ${formatCurrency(calculation.operatingExpenseDeduction)}
과세 대상액: ${formatCurrency(calculation.taxableAmount)}
원천징수세: ${formatCurrency(calculation.taxAmount)}
실수령액: ${formatCurrency(calculation.netDividend)}

프로젝트 성과: ${(calculation.performanceRatio * 100).toFixed(1)}%
계산일시: ${calculation.calculatedAt.toLocaleString('ko-KR')}
    `.trim()
  }

  // Validate dividend calculation inputs
  validateCalculationInput(input: DividendCalculationInput): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!input.investmentId) {
      errors.push('투자 ID가 필요합니다.')
    }

    if (input.investmentAmount <= 0) {
      errors.push('투자 금액은 0보다 커야 합니다.')
    }

    if (input.expectedReturnRate < 0 || input.expectedReturnRate > 100) {
      errors.push('예상 수익률은 0-100% 범위여야 합니다.')
    }

    if (input.projectPerformance < 0 || input.projectPerformance > 2) {
      errors.push('프로젝트 성과는 0-200% 범위여야 합니다.')
    }

    if (input.operatingExpenses < 0) {
      errors.push('운영비는 0 이상이어야 합니다.')
    }

    if (input.taxRate < 0 || input.taxRate > 100) {
      errors.push('세율은 0-100% 범위여야 합니다.')
    }

    if (!input.calculationPeriod.year || !input.calculationPeriod.month) {
      errors.push('계산 기간이 필요합니다.')
    }

    if (input.calculationPeriod.month < 1 || input.calculationPeriod.month > 12) {
      errors.push('월은 1-12 범위여야 합니다.')
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  // Calculate annual dividend summary
  calculateAnnualSummary(monthlyCalculations: DividendCalculationResult[]): {
    year: number
    totalGrossDividend: number
    totalTaxAmount: number
    totalNetDividend: number
    monthlyBreakdown: { month: number; amount: number }[]
    averagePerformance: number
  } {
    if (monthlyCalculations.length === 0) {
      return {
        year: new Date().getFullYear(),
        totalGrossDividend: 0,
        totalTaxAmount: 0,
        totalNetDividend: 0,
        monthlyBreakdown: [],
        averagePerformance: 0
      }
    }

    const year = parseInt(monthlyCalculations[0].period.split('-')[0])
    const totalGrossDividend = monthlyCalculations.reduce((sum, calc) => sum + calc.grossDividend, 0)
    const totalTaxAmount = monthlyCalculations.reduce((sum, calc) => sum + calc.taxAmount, 0)
    const totalNetDividend = monthlyCalculations.reduce((sum, calc) => sum + calc.netDividend, 0)
    
    const monthlyBreakdown = monthlyCalculations.map(calc => ({
      month: parseInt(calc.period.split('-')[1]),
      amount: calc.netDividend
    }))

    const averagePerformance = monthlyCalculations.reduce((sum, calc) => sum + calc.performanceRatio, 0) / monthlyCalculations.length

    return {
      year,
      totalGrossDividend,
      totalTaxAmount,
      totalNetDividend,
      monthlyBreakdown,
      averagePerformance
    }
  }
}

// Export singleton instance
export const dividendCalculator = new DividendCalculator()

// Default calculation parameters
export const DEFAULT_CALCULATION_PARAMS = {
  taxRate: 15.4, // 15.4% (지방소득세 포함)
  operatingExpensesPerMillion: 5000, // 백만원당 월 5천원
  minimumDividend: 1000 // 최소 배당금 1천원
}

// Convenience functions
export const calculateSingleDividend = (
  investmentAmount: number,
  expectedReturnRate: number,
  projectPerformance: number = 1.0,
  period: { year: number; month: number }
): DividendCalculationResult => {
  return dividendCalculator.calculateMonthlyDividend({
    investmentId: 'temp',
    investmentAmount,
    expectedReturnRate,
    projectPerformance,
    operatingExpenses: DEFAULT_CALCULATION_PARAMS.operatingExpensesPerMillion,
    taxRate: DEFAULT_CALCULATION_PARAMS.taxRate,
    calculationPeriod: period
  })
}

export const formatDividendPeriod = (year: number, month: number): string => {
  return `${year}년 ${month}월`
}

export const parseDividendPeriod = (period: string): { year: number; month: number } => {
  const [year, month] = period.split('-').map(Number)
  return { year, month }
}