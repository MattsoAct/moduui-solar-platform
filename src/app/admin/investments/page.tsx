'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { FormStatusMessage } from '@/components/ui/AccessibleForm'
import { formatCurrency } from '@/utils/format'

interface Investment {
  id: string
  totalAmount: number
  expectedMonthlyReturn: number
  status: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED'
  investmentDate: string
  member: {
    name: string
    memberNumber: string
    user: {
      email: string
      phoneNumber: string
    }
  }
  project: {
    name: string
    location: string
  }
  virtualAccount?: {
    accountNumber: string
    bankName: string
    depositAmount: number
    expiresAt: string
  }
}

export default function InvestmentsManagement() {
  const [investments, setInvestments] = useState<Investment[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'COMPLETED' | 'CANCELLED'>('ALL')
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const [processingInvestment, setProcessingInvestment] = useState<string | null>(null)

  useEffect(() => {
    loadInvestments()
  }, [filter])

  const loadInvestments = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/investments?status=${filter}`)
      
      if (response.ok) {
        const data = await response.json()
        setInvestments(data.investments)
      } else {
        throw new Error('Failed to load investments')
      }
    } catch (error) {
      console.error('Error loading investments:', error)
      setMessage({ type: 'error', text: '투자 목록을 불러오는데 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const updateInvestmentStatus = async (investmentId: string, status: 'APPROVED' | 'CANCELLED', action: string) => {
    try {
      setProcessingInvestment(investmentId)
      setMessage(null)

      const response = await fetch(`/api/admin/investments/${investmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      })

      if (response.ok) {
        setMessage({ type: 'success', text: `투자가 ${action}되었습니다.` })
        loadInvestments() // Reload the list
      } else {
        throw new Error(`Failed to ${action.toLowerCase()} investment`)
      }
    } catch (error) {
      console.error(`Error ${action.toLowerCase()} investment:`, error)
      setMessage({ type: 'error', text: `투자 ${action}에 실패했습니다.` })
    } finally {
      setProcessingInvestment(null)
    }
  }

  const confirmPayment = async (investmentId: string) => {
    try {
      setProcessingInvestment(investmentId)
      setMessage(null)

      const response = await fetch(`/api/admin/investments/${investmentId}/payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        setMessage({ type: 'success', text: '입금이 확인되었습니다.' })
        loadInvestments()
      } else {
        throw new Error('Failed to confirm payment')
      }
    } catch (error) {
      console.error('Error confirming payment:', error)
      setMessage({ type: 'error', text: '입금 확인에 실패했습니다.' })
    } finally {
      setProcessingInvestment(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles = {
      PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      APPROVED: 'bg-blue-100 text-blue-800 border-blue-200',
      COMPLETED: 'bg-green-100 text-green-800 border-green-200',
      CANCELLED: 'bg-red-100 text-red-800 border-red-200'
    }
    
    const labels = {
      PENDING: '검토 중',
      APPROVED: '승인됨',
      COMPLETED: '완료',
      CANCELLED: '취소됨'
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    )
  }

  const filteredInvestments = investments.filter(investment => {
    if (filter === 'ALL') return true
    return investment.status === filter
  })

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <StaggerContainer className="mb-8">
            <StaggerItem>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
                    투자 관리
                  </h1>
                  <p className="text-gray-600">
                    투자 신청 검토 및 승인 관리
                  </p>
                </div>
                <Button onClick={loadInvestments} variant="outline">
                  새로고침
                </Button>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Filters */}
          <StaggerItem>
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2">
                  {(['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'CANCELLED'] as const).map((status) => (
                    <Button
                      key={status}
                      variant={filter === status ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilter(status)}
                    >
                      {status === 'ALL' ? '전체' : 
                       status === 'PENDING' ? '검토 중' :
                       status === 'APPROVED' ? '승인됨' :
                       status === 'COMPLETED' ? '완료' : '취소됨'}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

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

          {/* Investments List */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <StaggerContainer className="space-y-4">
              {filteredInvestments.length === 0 ? (
                <StaggerItem>
                  <Card>
                    <CardContent className="py-12 text-center">
                      <p className="text-gray-600">조건에 맞는 투자가 없습니다.</p>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ) : (
                filteredInvestments.map((investment) => (
                  <StaggerItem key={investment.id}>
                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4 mb-4">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {investment.project.name}
                                </h3>
                                <p className="text-sm text-gray-600">
                                  {investment.project.location}
                                </p>
                              </div>
                              {getStatusBadge(investment.status)}
                            </div>
                            
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm mb-4">
                              <div>
                                <span className="text-gray-500">투자자:</span>
                                <p className="font-medium">
                                  {investment.member.name} ({investment.member.memberNumber})
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">연락처:</span>
                                <p className="font-medium">{investment.member.user.phoneNumber}</p>
                              </div>
                              <div>
                                <span className="text-gray-500">이메일:</span>
                                <p className="font-medium">{investment.member.user.email}</p>
                              </div>
                              <div>
                                <span className="text-gray-500">투자금액:</span>
                                <p className="font-medium text-blue-600">
                                  {formatCurrency(investment.totalAmount)}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">예상 월수익:</span>
                                <p className="font-medium text-green-600">
                                  {formatCurrency(investment.expectedMonthlyReturn)}
                                </p>
                              </div>
                              <div>
                                <span className="text-gray-500">신청일:</span>
                                <p className="font-medium">
                                  {new Date(investment.investmentDate).toLocaleDateString('ko-KR')}
                                </p>
                              </div>
                            </div>

                            {/* Virtual Account Info */}
                            {investment.virtualAccount && (
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <h4 className="font-medium text-blue-900 mb-2">가상계좌 정보</h4>
                                <div className="grid md:grid-cols-3 gap-4 text-sm">
                                  <div>
                                    <span className="text-blue-700">은행:</span>
                                    <p className="font-medium">{investment.virtualAccount.bankName}</p>
                                  </div>
                                  <div>
                                    <span className="text-blue-700">계좌번호:</span>
                                    <p className="font-medium">{investment.virtualAccount.accountNumber}</p>
                                  </div>
                                  <div>
                                    <span className="text-blue-700">입금마감:</span>
                                    <p className="font-medium">
                                      {new Date(investment.virtualAccount.expiresAt).toLocaleDateString('ko-KR')}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col space-y-2 ml-4">
                            {investment.status === 'PENDING' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => updateInvestmentStatus(investment.id, 'APPROVED', '승인')}
                                  disabled={processingInvestment === investment.id}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  {processingInvestment === investment.id ? (
                                    <LoadingSpinner size="sm" />
                                  ) : (
                                    '승인'
                                  )}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateInvestmentStatus(investment.id, 'CANCELLED', '거절')}
                                  disabled={processingInvestment === investment.id}
                                  className="border-red-300 text-red-600 hover:bg-red-50"
                                >
                                  거절
                                </Button>
                              </>
                            )}
                            
                            {investment.status === 'APPROVED' && (
                              <Button
                                size="sm"
                                onClick={() => confirmPayment(investment.id)}
                                disabled={processingInvestment === investment.id}
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                {processingInvestment === investment.id ? (
                                  <LoadingSpinner size="sm" />
                                ) : (
                                  '입금 확인'
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))
              )}
            </StaggerContainer>
          )}
        </div>
      </div>
    </PageTransition>
  )
}