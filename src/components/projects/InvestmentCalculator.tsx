'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/utils/format'

interface InvestmentCalculatorProps {
  expectedReturnRate: number
  investmentPeriodMonths: number
  onInvestmentChange?: (data: InvestmentCalculation) => void
}

interface InvestmentCalculation {
  investmentAmount: number
  fixedContribution: number
  memberLoan: number
  totalAmount: number
  monthlyReturn: number
  totalReturn: number
  totalReturnAmount: number
}

export function InvestmentCalculator({ 
  expectedReturnRate, 
  investmentPeriodMonths,
  onInvestmentChange 
}: InvestmentCalculatorProps) {
  const [investmentAmount, setInvestmentAmount] = useState<number>(10000000) // 기본 1천만원
  const [calculation, setCalculation] = useState<InvestmentCalculation | null>(null)

  const calculateInvestment = (amount: number): InvestmentCalculation => {
    const fixedContribution = 100000 // 고정 출자금 10만원
    const memberLoan = amount // 조합원 대출금
    const totalAmount = fixedContribution + memberLoan
    
    // 월 수익률 계산 (연 수익률 / 12)
    const monthlyReturnRate = expectedReturnRate / 100 / 12
    const monthlyReturn = Math.floor(memberLoan * monthlyReturnRate)
    
    // 총 수익 계산
    const totalReturn = monthlyReturn * investmentPeriodMonths
    const totalReturnAmount = totalAmount + totalReturn

    return {
      investmentAmount: amount,
      fixedContribution,
      memberLoan,
      totalAmount,
      monthlyReturn,
      totalReturn,
      totalReturnAmount
    }
  }

  useEffect(() => {
    const calc = calculateInvestment(investmentAmount)
    setCalculation(calc)
    onInvestmentChange?.(calc)
  }, [investmentAmount, expectedReturnRate, investmentPeriodMonths, onInvestmentChange])

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value.replace(/,/g, '')) || 0
    setInvestmentAmount(value)
  }

  const setPresetAmount = (amount: number) => {
    setInvestmentAmount(amount)
  }

  const isValidAmount = investmentAmount >= 10000000 // 최소 1천만원

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          투자 계산기
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 투자 금액 입력 */}
        <div>
          <Input
            label="투자 금액"
            type="text"
            value={investmentAmount.toLocaleString()}
            onChange={handleAmountChange}
            placeholder="투자할 금액을 입력하세요"
            error={!isValidAmount ? '최소 투자 금액은 1,000만원입니다.' : undefined}
            helperText="최소 1,000만원부터 투자 가능합니다."
          />
          
          {/* 금액 프리셋 버튼 */}
          <div className="flex flex-wrap gap-2 mt-2">
            {[10000000, 20000000, 30000000, 50000000, 100000000].map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                onClick={() => setPresetAmount(amount)}
                className={investmentAmount === amount ? 'bg-blue-50 border-blue-500' : ''}
              >
                {formatCurrency(amount).replace('₩', '')}
              </Button>
            ))}
          </div>
        </div>

        {/* 계산 결과 */}
        {calculation && isValidAmount && (
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-gray-900">투자 구성</h4>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-gray-600">고정 출자금</div>
                <div className="font-semibold">{formatCurrency(calculation.fixedContribution)}</div>
              </div>
              <div>
                <div className="text-gray-600">조합원 대출금</div>
                <div className="font-semibold">{formatCurrency(calculation.memberLoan)}</div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">총 투자 금액</span>
                <span className="text-lg font-bold text-blue-600">
                  {formatCurrency(calculation.totalAmount)}
                </span>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <h4 className="font-semibold text-gray-900">예상 수익</h4>
              
              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">월 예상 수익</span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(calculation.monthlyReturn)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">총 예상 수익 ({investmentPeriodMonths}개월)</span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(calculation.totalReturn)}
                  </span>
                </div>
                
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-semibold">총 수령 예상액</span>
                  <span className="text-lg font-bold text-green-600">
                    {formatCurrency(calculation.totalReturnAmount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs text-gray-500 mt-4">
              * 위 수익률은 예상 수익률이며, 실제 수익률은 발전량 및 전력 판매 가격에 따라 달라질 수 있습니다.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}