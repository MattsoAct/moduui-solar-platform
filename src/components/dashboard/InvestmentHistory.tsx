'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useInvestmentHistory } from '@/hooks/useDashboard'
import { formatCurrency, formatDate } from '@/utils/format'

interface InvestmentHistoryProps {
  className?: string
}

export function InvestmentHistory({ className }: InvestmentHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<string>('')
  
  const { data, loading, error } = useInvestmentHistory({
    page: currentPage,
    limit: 10,
    status: statusFilter || undefined
  })

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      PENDING: { label: '대기중', className: 'bg-yellow-100 text-yellow-800' },
      APPROVED: { label: '승인됨', className: 'bg-blue-100 text-blue-800' },
      ACTIVE: { label: '활성', className: 'bg-green-100 text-green-800' },
      COMPLETED: { label: '완료', className: 'bg-gray-100 text-gray-800' },
      CANCELLED: { label: '취소됨', className: 'bg-red-100 text-red-800' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    )
  }

  const getProjectStatusBadge = (status: string) => {
    const statusConfig = {
      RECRUITING: { label: '모집중', className: 'bg-blue-100 text-blue-800' },
      FUNDED: { label: '펀딩완료', className: 'bg-green-100 text-green-800' },
      CONSTRUCTION: { label: '건설중', className: 'bg-orange-100 text-orange-800' },
      OPERATING: { label: '운영중', className: 'bg-green-100 text-green-800' },
      COMPLETED: { label: '완료', className: 'bg-gray-100 text-gray-800' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.RECRUITING
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    )
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-8">
          <LoadingSpinner />
          <span className="ml-2">투자 내역을 불러오는 중...</span>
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
    <Card className={className}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>투자 내역</CardTitle>
          <div className="flex gap-2">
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
              <option value="APPROVED">승인됨</option>
              <option value="ACTIVE">활성</option>
              <option value="COMPLETED">완료</option>
              <option value="CANCELLED">취소됨</option>
            </select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!data?.investments.length ? (
          <div className="text-center py-8">
            <p className="text-gray-500">투자 내역이 없습니다.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {data.investments.map((investment) => (
                <div
                  key={investment.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">
                        {investment.project.name}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {investment.project.location} • {investment.project.capacityKw}kW
                      </p>
                    </div>
                    <div className="text-right">
                      {getStatusBadge(investment.status)}
                      <div className="mt-1">
                        {getProjectStatusBadge(investment.project.status)}
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-4 gap-4 mb-3">
                    <div>
                      <div className="text-sm text-gray-600">투자 금액</div>
                      <div className="font-semibold">
                        {formatCurrency(investment.totalAmount)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">예상 월 수익</div>
                      <div className="font-semibold text-green-600">
                        {formatCurrency(investment.expectedMonthlyReturn)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">누적 배당금</div>
                      <div className="font-semibold text-blue-600">
                        {formatCurrency(investment.totalDividends)}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">배당 횟수</div>
                      <div className="font-semibold">
                        {investment.dividendCount}회
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-sm text-gray-600">
                    <div>
                      투자일: {formatDate(investment.investmentDate)}
                    </div>
                    {investment.lastDividendDate && (
                      <div>
                        최근 배당: {formatDate(investment.lastDividendDate)}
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
  )
}