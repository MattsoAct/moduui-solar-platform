'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AccessibleFormField, AccessibleSelect, FormStatusMessage } from '@/components/ui/AccessibleForm'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatCurrency } from '@/utils/format'

interface DividendCalculation {
  investmentId: string
  memberName: string
  memberNumber: string
  projectName: string
  investmentAmount: number
  grossDividend: number
  taxAmount: number
  netDividend: number
  performanceRatio: number
}

interface DividendSummary {
  period: string
  totalInvestments: number
  totalGrossDividend: number
  totalTaxAmount: number
  totalNetDividend: number
  calculations: DividendCalculation[]
}

export default function DividendsManagement() {
  const [loading, setLoading] = useState(false)
  const [calculating, setCalculating] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  // Calculation parameters
  const [calculationParams, setCalculationParams] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    projectPerformance: 100, // 100% = expected performance
    operatingExpenses: 5000, // per million won
    taxRate: 15.4
  })

  // Calculation results
  const [dividendSummary, setDividendSummary] = useState<DividendSummary | null>(null)

  // Historical dividends
  const [historicalDividends, setHistoricalDividends] = useState<{
    period: string
    totalAmount: number
    memberCount: number
    status: 'CALCULATED' | 'PAID' | 'PROCESSING'
  }[]>([])

  useEffect(() => {
    loadHistoricalDividends()
  }, [])

  const loadHistoricalDividends = async () => {
    try {
      setLoading(true)
      // Mock data for now
      setHistoricalDividends([
        {
          period: '2024-02',
          totalAmount: 45000000,
          memberCount: 89,
          status: 'PAID'
        },
        {
          period: '2024-01',
          totalAmount: 42000000,
          memberCount: 85,
          status: 'PAID'
        },
        {
          period: '2023-12',
          totalAmount: 38000000,
          memberCount: 78,
          status: 'PAID'
        }
      ])
    } catch (error) {
      console.error('Error loading historical dividends:', error)
      setMessage({ type: 'error', text: '배당금 내역을 불러오는데 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const calculateDividends = async () => {
    try {
      setCalculating(true)
      setMessage(null)

      const response = await fetch('/api/admin/dividends/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(calculationParams)
      })

      const data = await response.json()

      if (data.success) {
        setDividendSummary(data.summary)
        setMessage({ type: 'success', text: '배당금 계산이 완료되었습니다.' })
      } else {
        setMessage({ type: 'error', text: data.error || '배당금 계산에 실패했습니다.' })
      }
    } catch (error) {
      console.error('Error calculating dividends:', error)
      setMessage({ type: 'error', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setCalculating(false)
    }
  }

  const processDividendPayments = async () => {
    if (!dividendSummary) return

    try {
      setProcessing(true)
      setMessage(null)

      const response = await fetch('/api/admin/dividends/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          period: dividendSummary.period,
          calculations: dividendSummary.calculations
        })
      })

      const data = await response.json()

      if (data.success) {
        setMessage({ type: 'success', text: '배당금 지급 처리가 시작되었습니다.' })
        setDividendSummary(null) // Clear current calculation
        loadHistoricalDividends() // Reload history
      } else {
        setMessage({ type: 'error', text: data.error || '배당금 지급 처리에 실패했습니다.' })
      }
    } catch (error) {
      console.error('Error processing dividend payments:', error)
      setMessage({ type: 'error', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setProcessing(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      CALCULATED: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      PROCESSING: 'bg-blue-100 text-blue-800 border-blue-200',
      PAID: 'bg-green-100 text-green-800 border-green-200'
    }
    
    const labels = {
      CALCULATED: '계산 완료',
      PROCESSING: '지급 중',
      PAID: '지급 완료'
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <StaggerContainer className="mb-8">
            <StaggerItem>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent mb-2">
                    배당금 관리
                  </h1>
                  <p className="text-gray-600">
                    월별 배당금 계산 및 지급 관리
                  </p>
                </div>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Status Message */}
          {message && (
            <StaggerItem>
              <div className="mb-6">
                <FormStatusMessage
                  type={message.type}
                  message={message.text}
                  onDismiss={() => setMessage(null)}
                />
              </div>
            </StaggerItem>
          )}

          {/* Calculation Parameters */}
          <StaggerItem>
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg mr-3 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  배당금 계산
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  <AccessibleFormField
                    label="계산 연도"
                    type="number"
                    value={calculationParams.year.toString()}
                    onChange={(value) => setCalculationParams(prev => ({ ...prev, year: parseInt(value) || new Date().getFullYear() }))}
                    required
                  />
                  
                  <AccessibleSelect
                    label="계산 월"
                    value={calculationParams.month.toString()}
                    onChange={(value) => setCalculationParams(prev => ({ ...prev, month: parseInt(value) }))}
                    options={Array.from({ length: 12 }, (_, i) => ({
                      value: (i + 1).toString(),
                      label: `${i + 1}월`
                    }))}
                    required
                  />
                  
                  <AccessibleFormField
                    label="프로젝트 성과 (%)"
                    type="number"
                    value={calculationParams.projectPerformance.toString()}
                    onChange={(value) => setCalculationParams(prev => ({ ...prev, projectPerformance: parseFloat(value) || 100 }))}
                    helpText="100% = 예상 성과 달성"
                    required
                  />
                  
                  <AccessibleFormField
                    label="운영비 (백만원당)"
                    type="number"
                    value={calculationParams.operatingExpenses.toString()}
                    onChange={(value) => setCalculationParams(prev => ({ ...prev, operatingExpenses: parseFloat(value) || 5000 }))}
                    helpText="월별 운영비 (원)"
                    required
                  />
                  
                  <AccessibleFormField
                    label="세율 (%)"
                    type="number"
                    value={calculationParams.taxRate.toString()}
                    onChange={(value) => setCalculationParams(prev => ({ ...prev, taxRate: parseFloat(value) || 15.4 }))}
                    helpText="원천징수세율"
                    required
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={calculateDividends}
                    disabled={calculating}
                    className="bg-yellow-600 hover:bg-yellow-700"
                  >
                    {calculating ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        계산 중...
                      </>
                    ) : (
                      '배당금 계산하기'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Calculation Results */}
          {dividendSummary && (
            <StaggerItem>
              <Card className="mb-8">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      계산 결과 ({dividendSummary.period})
                    </div>
                    <Button
                      onClick={processDividendPayments}
                      disabled={processing}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {processing ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          지급 처리 중...
                        </>
                      ) : (
                        '배당금 지급하기'
                      )}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Summary */}
                  <div className="grid md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-blue-600 mb-1">
                        {dividendSummary.totalInvestments}
                      </div>
                      <div className="text-sm text-gray-600">총 투자 건수</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-green-600 mb-1">
                        {formatCurrency(dividendSummary.totalGrossDividend)}
                      </div>
                      <div className="text-sm text-gray-600">총 배당금 (세전)</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-red-600 mb-1">
                        {formatCurrency(dividendSummary.totalTaxAmount)}
                      </div>
                      <div className="text-sm text-gray-600">총 원천징수세</div>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg text-center">
                      <div className="text-2xl font-bold text-yellow-600 mb-1">
                        {formatCurrency(dividendSummary.totalNetDividend)}
                      </div>
                      <div className="text-sm text-gray-600">총 실지급액</div>
                    </div>
                  </div>

                  {/* Detailed Results */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border p-3 text-left">조합원</th>
                          <th className="border p-3 text-left">프로젝트</th>
                          <th className="border p-3 text-right">투자금액</th>
                          <th className="border p-3 text-right">배당금(세전)</th>
                          <th className="border p-3 text-right">원천징수세</th>
                          <th className="border p-3 text-right">실지급액</th>
                          <th className="border p-3 text-center">성과</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dividendSummary.calculations.map((calc, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="border p-3">
                              <div>
                                <div className="font-medium">{calc.memberName}</div>
                                <div className="text-sm text-gray-500">{calc.memberNumber}</div>
                              </div>
                            </td>
                            <td className="border p-3">{calc.projectName}</td>
                            <td className="border p-3 text-right">{formatCurrency(calc.investmentAmount)}</td>
                            <td className="border p-3 text-right">{formatCurrency(calc.grossDividend)}</td>
                            <td className="border p-3 text-right">{formatCurrency(calc.taxAmount)}</td>
                            <td className="border p-3 text-right font-bold">{formatCurrency(calc.netDividend)}</td>
                            <td className="border p-3 text-center">
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                calc.performanceRatio >= 1 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {(calc.performanceRatio * 100).toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          )}

          {/* Historical Dividends */}
          <StaggerItem>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg mr-3 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  배당금 지급 내역
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : historicalDividends.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">배당금 지급 내역이 없습니다.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {historicalDividends.map((dividend, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-4">
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {dividend.period.replace('-', '년 ')}월 배당금
                              </h4>
                              <div className="text-sm text-gray-600 space-x-4">
                                <span>지급액: {formatCurrency(dividend.totalAmount)}</span>
                                <span>대상자: {dividend.memberCount}명</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="ml-4">
                          {getStatusBadge(dividend.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </StaggerItem>
        </div>
      </div>
    </PageTransition>
  )
}