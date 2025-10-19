'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { InteractiveCard } from '@/components/ui/InteractiveCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { formatCurrency, formatDate } from '@/utils/format'

interface DividendRecord {
  id: string
  period: string
  grossAmount: number
  taxAmount: number
  netAmount: number
  paidAt: string
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED'
  investment: {
    project: {
      name: string
    }
  }
}

interface DividendSummary {
  totalDividends: number
  totalTax: number
  totalNet: number
  currentYearDividends: number
  averageMonthlyDividend: number
}

interface DividendHistoryProps {
  userId?: string
}

export const DividendHistory: React.FC<DividendHistoryProps> = ({ userId }) => {
  const [dividends, setDividends] = useState<DividendRecord[]>([])
  const [summary, setSummary] = useState<DividendSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    loadDividendHistory()
  }, [selectedYear])

  const loadDividendHistory = async () => {
    try {
      setLoading(true)
      
      // Mock data for now - replace with actual API call
      const mockDividends: DividendRecord[] = [
        {
          id: '1',
          period: '2024-03',
          grossAmount: 580000,
          taxAmount: 89320,
          netAmount: 490680,
          paidAt: '2024-03-31',
          status: 'COMPLETED',
          investment: {
            project: {
              name: '안산 태양광 발전소 1호기'
            }
          }
        },
        {
          id: '2',
          period: '2024-02',
          grossAmount: 580000,
          taxAmount: 89320,
          netAmount: 490680,
          paidAt: '2024-02-29',
          status: 'COMPLETED',
          investment: {
            project: {
              name: '안산 태양광 발전소 1호기'
            }
          }
        },
        {
          id: '3',
          period: '2024-01',
          grossAmount: 580000,
          taxAmount: 89320,
          netAmount: 490680,
          paidAt: '2024-01-31',
          status: 'COMPLETED',
          investment: {
            project: {
              name: '안산 태양광 발전소 1호기'
            }
          }
        }
      ]

      setDividends(mockDividends)

      // Calculate summary
      const totalNet = mockDividends.reduce((sum, div) => sum + div.netAmount, 0)
      const totalGross = mockDividends.reduce((sum, div) => sum + div.grossAmount, 0)
      const totalTax = mockDividends.reduce((sum, div) => sum + div.taxAmount, 0)
      
      setSummary({
        totalDividends: totalGross,
        totalTax: totalTax,
        totalNet: totalNet,
        currentYearDividends: totalNet,
        averageMonthlyDividend: Math.round(totalNet / mockDividends.length)
      })

    } catch (error) {
      console.error('Error loading dividend history:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      PROCESSING: 'bg-blue-100 text-blue-800 border-blue-200',
      COMPLETED: 'bg-green-100 text-green-800 border-green-200',
      FAILED: 'bg-red-100 text-red-800 border-red-200'
    }
    
    const labels = {
      PENDING: '대기 중',
      PROCESSING: '처리 중',
      COMPLETED: '지급 완료',
      FAILED: '지급 실패'
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  const formatPeriod = (period: string) => {
    const [year, month] = period.split('-')
    return `${year}년 ${parseInt(month)}월`
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">배당금 내역을 불러오는 중...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Summary Cards */}
        {summary && (
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StaggerItem>
              <InteractiveCard hoverScale={1.02}>
                <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 mb-1">
                        {formatCurrency(summary.totalNet)}
                      </div>
                      <div className="text-sm text-gray-600">총 수령액</div>
                    </div>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.02}>
                <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600 mb-1">
                        {formatCurrency(summary.currentYearDividends)}
                      </div>
                      <div className="text-sm text-gray-600">{selectedYear}년 수령액</div>
                    </div>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.02}>
                <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600 mb-1">
                        {formatCurrency(summary.averageMonthlyDividend)}
                      </div>
                      <div className="text-sm text-gray-600">월평균 배당금</div>
                    </div>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.02}>
                <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600 mb-1">
                        {formatCurrency(summary.totalTax)}
                      </div>
                      <div className="text-sm text-gray-600">총 원천징수세</div>
                    </div>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>
          </StaggerContainer>
        )}

        {/* Year Filter */}
        <StaggerItem>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">배당금 내역</h3>
                <div className="flex items-center space-x-2">
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                      <option key={year} value={year}>{year}년</option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </StaggerItem>

        {/* Dividend Records */}
        <StaggerContainer className="space-y-4">
          {dividends.length === 0 ? (
            <StaggerItem>
              <Card>
                <CardContent className="py-12 text-center">
                  <div className="text-gray-500">
                    <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                    <p>배당금 내역이 없습니다.</p>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ) : (
            dividends.map((dividend) => (
              <StaggerItem key={dividend.id}>
                <InteractiveCard hoverScale={1.01}>
                  <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-3">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900">
                                {formatPeriod(dividend.period)} 배당금
                              </h4>
                              <p className="text-sm text-gray-600">
                                {dividend.investment.project.name}
                              </p>
                            </div>
                            {getStatusBadge(dividend.status)}
                          </div>
                          
                          <div className="grid md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">배당금 (세전):</span>
                              <p className="font-semibold text-gray-900">
                                {formatCurrency(dividend.grossAmount)}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">원천징수세:</span>
                              <p className="font-semibold text-red-600">
                                -{formatCurrency(dividend.taxAmount)}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">실수령액:</span>
                              <p className="font-semibold text-green-600">
                                {formatCurrency(dividend.netAmount)}
                              </p>
                            </div>
                            <div>
                              <span className="text-gray-500">지급일:</span>
                              <p className="font-semibold text-gray-900">
                                {formatDate(new Date(dividend.paidAt))}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="ml-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              // This would download dividend statement
                              console.log('Download dividend statement for', dividend.id)
                            }}
                          >
                            명세서 다운로드
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </InteractiveCard>
              </StaggerItem>
            ))
          )}
        </StaggerContainer>

        {/* Tax Information */}
        <StaggerItem>
          <Card className="border-l-4 border-l-yellow-500">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">세금 안내</h4>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>• 배당소득에 대해 15.4% (소득세 14% + 지방소득세 1.4%)가 원천징수됩니다.</p>
                    <p>• 연말정산 시 종합소득세 신고를 통해 세액 조정이 가능합니다.</p>
                    <p>• 세무 관련 문의는 세무사와 상담하시기 바랍니다.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </StaggerItem>
      </div>
    </PageTransition>
  )
}