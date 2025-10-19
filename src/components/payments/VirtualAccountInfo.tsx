'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAuth } from '@/contexts/AuthContext'
import { formatCurrency } from '@/utils/format'

interface VirtualAccountData {
  accountNumber: string
  bankName: string
  bankCode: string
  depositAmount: number
  expiresAt: string
  isDeposited: boolean
  depositedAt?: string
  remainingTime?: {
    hours: number
    minutes: number
    total: number
  }
}

interface PaymentStatusData {
  investmentStatus: string
  paymentStatus: 'NO_ACCOUNT' | 'PENDING' | 'COMPLETED' | 'EXPIRED'
  virtualAccount?: VirtualAccountData
  message: string
  instructions?: {
    message: string
    notes: string[]
  }
}

interface VirtualAccountInfoProps {
  investmentId: string
  onStatusChange?: (status: string) => void
}

export function VirtualAccountInfo({ investmentId, onStatusChange }: VirtualAccountInfoProps) {
  const [paymentData, setPaymentData] = useState<PaymentStatusData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const { token } = useAuth()

  const fetchPaymentStatus = async () => {
    if (!token) return

    try {
      setError(null)
      const response = await fetch(`/api/payments/status?investmentId=${investmentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('결제 상태를 불러오는데 실패했습니다')
      }

      const data = await response.json()
      setPaymentData(data)
      
      if (onStatusChange) {
        onStatusChange(data.paymentStatus)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const createVirtualAccount = async () => {
    if (!token) return

    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/payments/virtual-account', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ investmentId })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '가상계좌 생성에 실패했습니다')
      }

      // 생성 후 상태 새로고침
      await fetchPaymentStatus()
    } catch (err) {
      setError(err instanceof Error ? err.message : '가상계좌 생성 중 오류가 발생했습니다')
      setLoading(false)
    }
  }

  const refreshStatus = async () => {
    setRefreshing(true)
    await fetchPaymentStatus()
  }

  // 자동 새로고침 (30초마다)
  useEffect(() => {
    fetchPaymentStatus()

    const interval = setInterval(() => {
      if (paymentData?.paymentStatus === 'PENDING') {
        fetchPaymentStatus()
      }
    }, 30000) // 30초마다

    return () => clearInterval(interval)
  }, [investmentId, token])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('계좌번호가 복사되었습니다')
    }).catch(() => {
      alert('복사에 실패했습니다')
    })
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      NO_ACCOUNT: { label: '계좌 미생성', className: 'bg-gray-100 text-gray-800' },
      PENDING: { label: '입금 대기', className: 'bg-yellow-100 text-yellow-800' },
      COMPLETED: { label: '입금 완료', className: 'bg-green-100 text-green-800' },
      EXPIRED: { label: '만료됨', className: 'bg-red-100 text-red-800' }
    }
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.NO_ACCOUNT
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.className}`}>
        {config.label}
      </span>
    )
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <LoadingSpinner />
          <span className="ml-2">결제 정보를 불러오는 중...</span>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchPaymentStatus}>다시 시도</Button>
        </CardContent>
      </Card>
    )
  }

  if (!paymentData) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* 상태 표시 */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              결제 상태
              {getStatusBadge(paymentData.paymentStatus)}
            </CardTitle>
            {paymentData.paymentStatus === 'PENDING' && (
              <Button
                variant="outline"
                size="sm"
                onClick={refreshStatus}
                disabled={refreshing}
              >
                {refreshing ? <LoadingSpinner size="sm" /> : '새로고침'}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">{paymentData.message}</p>
        </CardContent>
      </Card>

      {/* 가상계좌 정보 */}
      {paymentData.paymentStatus === 'NO_ACCOUNT' && (
        <Card>
          <CardHeader>
            <CardTitle>가상계좌 생성</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              투자금 입금을 위한 가상계좌를 생성해주세요.
            </p>
            <Button onClick={createVirtualAccount} disabled={loading}>
              가상계좌 생성하기
            </Button>
          </CardContent>
        </Card>
      )}

      {paymentData.virtualAccount && (
        <Card>
          <CardHeader>
            <CardTitle>입금 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 계좌 정보 */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="grid gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">은행명</span>
                  <span className="font-semibold">{paymentData.virtualAccount.bankName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">계좌번호</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">
                      {paymentData.virtualAccount.accountNumber}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(paymentData.virtualAccount!.accountNumber)}
                    >
                      복사
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">입금 금액</span>
                  <span className="font-semibold text-lg text-blue-600">
                    {formatCurrency(paymentData.virtualAccount.depositAmount)}
                  </span>
                </div>
                {paymentData.virtualAccount.remainingTime && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">남은 시간</span>
                    <span className="font-semibold text-orange-600">
                      {paymentData.virtualAccount.remainingTime.hours}시간 {paymentData.virtualAccount.remainingTime.minutes}분
                    </span>
                  </div>
                )}
                {paymentData.virtualAccount.depositedAt && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">입금 완료 시간</span>
                    <span className="font-semibold text-green-600">
                      {new Date(paymentData.virtualAccount.depositedAt).toLocaleString('ko-KR')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* 입금 안내 */}
            {paymentData.instructions && (
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-semibold text-yellow-800 mb-2">
                  {paymentData.instructions.message}
                </h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {paymentData.instructions.notes.map((note, index) => (
                    <li key={index} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 입금 완료 메시지 */}
            {paymentData.paymentStatus === 'COMPLETED' && (
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-green-800">입금이 완료되었습니다!</h4>
                    <p className="text-sm text-green-700">
                      투자 처리가 완료되었습니다. 감사합니다.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 만료 메시지 */}
            {paymentData.paymentStatus === 'EXPIRED' && (
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-red-800">가상계좌가 만료되었습니다</h4>
                    <p className="text-sm text-red-700">
                      새로운 가상계좌 생성이 필요합니다. 고객센터로 문의해주세요.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}