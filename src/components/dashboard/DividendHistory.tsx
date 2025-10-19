'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useDividendHistory } from '@/hooks/useDashboard'
import { formatCurrency, formatDate } from '@/utils/format'

interface DividendHistoryProps {
  className?: string
}

export function DividendHistory({ className }: DividendHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [yearFilter, setYearFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  
  const { data, loading, error } = useDividendHistory({
    page: currentPage,
    limit: 10,
    year: yearFilter || undefined,
    status: statusFilter || undefined
  })

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { label: '대기중', className: 'bg-yellow-100 text-yellow-800' },
      PROCESSING: { label: '처리중', className: 'bg-blue-100 text-blue-800' },
      COMPLETED: { label: '완료', className: 'bg-green-100 text-green-800' },
      FAILED: { label: '실패', className: 'bg-red-100 text-red-800' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    )
  }

  // 연도 옵션 생성 (현재 연도부터 5년 전까지)
  const currentYear = new Date().getFullYear()
  const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear - i)

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-8">
          <LoadingSpinner />
          <span className="ml-2">배당금 내역을 불러오는 중...</span>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>다시 시도</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={className}>
      {/* 연도별 통계 */}
      {data?.yearlyTotals && Object.keys(data.yearlyTotals).length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>연도별 배당금 통계</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {Object.entries(data.yearlyTotals)
                .sort(([a], [b]) => parseInt(b) - parseInt(a))
                .map(([year, totals]) => (
                  <div key={year} className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
                    <div className="text-lg font-semibold text-green-800 mb-2">
                      {year}년
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">총 배당금:</span>
                        <span className="font-semibold">{formatCurrency(totals.total)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">세금:</span>
                        <span className="text-red-600">{formatCurrency(totals.tax)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-1">
                        <span className="text-gray-600">실수령액:</span>
                        <span className="font-semibold text-green-600">{formatCurrency(totals.net)}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 배당금 내역 */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>배당금 내역</CardTitle>
            <div className="flex gap-2">
              <select
                value={yearFilter}
                onChange={(e) => {
                  setYearFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="">전체 연도</option>
                {yearOptions.map(year => (
                  <option key={year} value={year}>{year}년</option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="">전체 상태</option>
                <option value="PENDING">대기중</option>
                <option value="PROCESSING">처리중</option>
                <option value="COMPLETED">완료</option>
                <option value="FAILED">실패</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!data?.dividends.length ? (
            <div className="text-center py-8">
              <p className="text-gray-500">배당금 내역이 없습니다.</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {data.dividends.map((dividend) => (
                  <div
                    key={dividend.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">
                          {dividend.project.name}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {dividend.project.location} • {dividend.project.capacityKw}kW
                        </p>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(dividend.status)}
                        <div className="text-sm text-gray-600 mt-1">
                          {formatDate(dividend.paymentDate)}
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-4 gap-4 mb-3">
                      <div>
                        <div className="text-sm text-gray-600">배당금 (세전)</div>
                        <div className="font-semibold text-lg">
                          {formatCurrency(dividend.amount)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">세금</div>
                        <div className="font-semibold text-red-600">
                          -{formatCurrency(dividend.taxAmount)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">실수령액</div>
                        <div className="font-semibold text-green-600 text-lg">
                          {formatCurrency(dividend.netAmount)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">투자 원금</div>
                        <div className="font-semibold">
                          {formatCurrency(dividend.investment.totalAmount)}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <div>
                        투자일: {formatDate(dividend.investment.investmentDate)}
                      </div>
                      {dividend.bankTransactionId && (
                        <div>
                          거래번호: {dividend.bankTransactionId}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {data.pagination.totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={!data.pagination.hasPrev}
                  >
                    이전
                  </Button>
                  
                  <span className="text-sm text-gray-600">
                    {data.pagination.page} / {data.pagination.totalPages}
                  </span>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => prev + 1)}
                    disabled={!data.pagination.hasNext}
                  >
                    다음
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}