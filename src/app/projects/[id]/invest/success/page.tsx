'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { VirtualAccountInfo } from '@/components/payments/VirtualAccountInfo'
import { formatCurrency } from '@/utils/format'

interface InvestmentResult {
  investment: {
    id: string
    totalAmount: number
    expectedMonthlyReturn: number
    investmentDate: string
    status: string
    project: {
      name: string
      location: string
    }
    member: {
      name: string
      memberNumber: string
    }
  }
  virtualAccount: {
    accountNumber: string
    bankCode: string
    bankName: string
    depositAmount: number
    expiresAt: string
  }
}

export default function InvestSuccessPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [investmentData, setInvestmentData] = useState<InvestmentResult | null>(null)
  const [loading, setLoading] = useState(true)

  const investmentId = searchParams.get('investmentId')

  useEffect(() => {
    // In a real implementation, you would fetch the investment data by ID
    // For now, we'll simulate the data based on the URL parameters
    const mockData: InvestmentResult = {
      investment: {
        id: investmentId || 'mock-id',
        totalAmount: 10100000,
        expectedMonthlyReturn: 54000,
        investmentDate: new Date().toISOString(),
        status: 'PENDING',
        project: {
          name: '안산 태양광 발전소 1호기',
          location: '경기도 안산시 단원구'
        },
        member: {
          name: '김태양',
          memberNumber: 'M2024001'
        }
      },
      virtualAccount: {
        accountNumber: `9999${Date.now().toString().slice(-8)}`,
        bankCode: '004',
        bankName: 'KB국민은행',
        depositAmount: 10100000,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    }

    setInvestmentData(mockData)
    setLoading(false)
  }, [investmentId])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!investmentData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">투자 정보를 찾을 수 없습니다</h2>
          <p className="text-gray-600 mb-4">잘못된 접근이거나 만료된 링크입니다.</p>
          <Button onClick={() => router.push('/projects')}>프로젝트 목록으로</Button>
        </div>
      </div>
    )
  }

  const { investment, virtualAccount } = investmentData
  const expiryDate = new Date(virtualAccount.expiresAt)
  const daysLeft = Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">투자 신청이 완료되었습니다!</h1>
          <p className="text-gray-600">
            심사 완료 후 가상계좌로 입금 안내를 드리겠습니다.
          </p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Investment Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                투자 신청 정보
                <Badge variant="warning">심사 대기중</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">신청 번호</div>
                    <div className="font-mono text-sm">{investment.id}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">프로젝트</div>
                    <div className="font-semibold">{investment.project.name}</div>
                    <div className="text-sm text-gray-600">{investment.project.location}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">신청일</div>
                    <div>{new Date(investment.investmentDate).toLocaleDateString('ko-KR')}</div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-gray-600 mb-1">투자 금액</div>
                    <div className="text-2xl font-bold text-blue-600">
                      {formatCurrency(investment.totalAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">예상 월 수익</div>
                    <div className="text-lg font-semibold text-green-600">
                      {formatCurrency(investment.expectedMonthlyReturn)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">신청자</div>
                    <div>{investment.member.name} ({investment.member.memberNumber})</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Information */}
          {investmentId && (
            <VirtualAccountInfo 
              investmentId={investmentId}
              onStatusChange={(status) => {
                console.log('Payment status changed:', status)
              }}
            />
          )}

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>다음 단계</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4 mt-1">
                    1
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">심사 진행</div>
                    <div className="text-sm text-gray-600">1-2 영업일 내 투자 신청 심사가 진행됩니다.</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-gray-300 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4 mt-1">
                    2
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">승인 및 입금 안내</div>
                    <div className="text-sm text-gray-600">심사 승인 후 SMS와 이메일로 입금 안내를 드립니다.</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-gray-300 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4 mt-1">
                    3
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">입금 확인 및 증서 발급</div>
                    <div className="text-sm text-gray-600">입금 확인 후 조합원증, 출자증서 등을 발급해드립니다.</div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-gray-300 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-4 mt-1">
                    4
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">투자 시작</div>
                    <div className="text-sm text-gray-600">프로젝트 운영 시작 후 매월 배당금을 지급받습니다.</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={`/projects/${params.id}`}>
              <Button variant="outline" size="lg">
                프로젝트 상세보기
              </Button>
            </Link>
            <Link href="/projects">
              <Button size="lg">
                다른 프로젝트 보기
              </Button>
            </Link>
          </div>

          {/* Contact Information */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="font-semibold text-gray-900 mb-2">문의사항이 있으신가요?</h3>
                <p className="text-sm text-gray-600 mb-4">
                  투자 관련 문의는 고객센터로 연락해주세요.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <div className="flex items-center justify-center">
                    <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="text-sm">1588-0000</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <svg className="w-4 h-4 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="text-sm">support@solarcoop.kr</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}