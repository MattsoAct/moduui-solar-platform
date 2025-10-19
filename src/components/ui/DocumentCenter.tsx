'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { InteractiveCard } from '@/components/ui/InteractiveCard'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { FormStatusMessage } from '@/components/ui/AccessibleForm'
import { formatCurrency, formatDate } from '@/utils/format'

interface Investment {
  id: string
  totalAmount: number
  investmentDate: string
  status: string
  project: {
    name: string
    location: string
  }
}

interface DocumentCenterProps {
  userId?: string
}

export const DocumentCenter: React.FC<DocumentCenterProps> = ({ userId }) => {
  const [investments, setInvestments] = useState<Investment[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  useEffect(() => {
    loadInvestments()
  }, [])

  const loadInvestments = async () => {
    try {
      setLoading(true)
      // This would be replaced with actual API call to get user's investments
      // const response = await fetch('/api/user/investments')
      // const data = await response.json()
      // setInvestments(data.investments)
      
      // Mock data for now
      setInvestments([
        {
          id: '1',
          totalAmount: 10000000,
          investmentDate: '2024-01-15',
          status: 'COMPLETED',
          project: {
            name: '안산 태양광 발전소 1호기',
            location: '경기도 안산시'
          }
        },
        {
          id: '2',
          totalAmount: 15000000,
          investmentDate: '2024-02-20',
          status: 'COMPLETED',
          project: {
            name: '제주 해안 태양광 발전소',
            location: '제주특별자치도'
          }
        }
      ])
    } catch (error) {
      console.error('Error loading investments:', error)
      setMessage({ type: 'error', text: '투자 내역을 불러오는데 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const downloadDocument = async (type: 'member-certificate' | 'investment-certificate', investmentId?: string) => {
    try {
      setDownloading(type + (investmentId || ''))
      setMessage(null)

      let url = ''
      if (type === 'member-certificate') {
        url = '/api/documents/member-certificate'
      } else if (type === 'investment-certificate' && investmentId) {
        url = `/api/documents/investment-certificate/${investmentId}`
      }

      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error('Failed to download document')
      }

      // Get filename from response headers
      const contentDisposition = response.headers.get('content-disposition')
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : 'document.pdf'

      // Create blob and download
      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)

      setMessage({ type: 'success', text: '문서가 다운로드되었습니다.' })
    } catch (error) {
      console.error('Error downloading document:', error)
      setMessage({ type: 'error', text: '문서 다운로드에 실패했습니다.' })
    } finally {
      setDownloading(null)
    }
  }

  return (
    <PageTransition>
      <div className="space-y-6">
        {/* Header */}
        <StaggerContainer>
          <StaggerItem>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                문서 센터
              </h2>
              <p className="text-gray-600">
                투자 관련 문서를 다운로드하고 관리하세요
              </p>
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* Status Message */}
        {message && (
          <StaggerItem>
            <FormStatusMessage
              type={message.type}
              message={message.text}
              onDismiss={() => setMessage(null)}
            />
          </StaggerItem>
        )}

        {/* Member Certificate */}
        <StaggerItem>
          <InteractiveCard hoverScale={1.02}>
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg mr-3 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  조합원증
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  모두의 태양광 협동조합 조합원임을 증명하는 공식 문서입니다.
                </p>
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    <p>• 조합원 자격 증명</p>
                    <p>• 각종 혜택 이용 시 필요</p>
                  </div>
                  <Button
                    onClick={() => downloadDocument('member-certificate')}
                    disabled={downloading === 'member-certificate'}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {downloading === 'member-certificate' ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        다운로드 중...
                      </>
                    ) : (
                      '다운로드'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </InteractiveCard>
        </StaggerItem>

        {/* Investment Certificates */}
        <StaggerContainer>
          <StaggerItem>
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg mr-3 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  투자증서
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-6">
                  완료된 투자에 대한 공식 투자증서를 다운로드할 수 있습니다.
                </p>

                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : investments.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">완료된 투자가 없습니다.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {investments.map((investment) => (
                      <div
                        key={investment.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">
                            {investment.project.name}
                          </h4>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>위치: {investment.project.location}</p>
                            <p>투자금액: {formatCurrency(investment.totalAmount)}</p>
                            <p>투자일: {formatDate(new Date(investment.investmentDate))}</p>
                          </div>
                        </div>
                        <div className="ml-4">
                          {investment.status === 'COMPLETED' ? (
                            <Button
                              size="sm"
                              onClick={() => downloadDocument('investment-certificate', investment.id)}
                              disabled={downloading === `investment-certificate${investment.id}`}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              {downloading === `investment-certificate${investment.id}` ? (
                                <>
                                  <LoadingSpinner size="sm" className="mr-2" />
                                  다운로드 중...
                                </>
                              ) : (
                                '다운로드'
                              )}
                            </Button>
                          ) : (
                            <span className="text-sm text-gray-500 px-3 py-2 bg-gray-200 rounded-md">
                              투자 완료 후 이용 가능
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </StaggerItem>
        </StaggerContainer>

        {/* Coming Soon */}
        <StaggerItem>
          <InteractiveCard hoverScale={1.02}>
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg mr-3 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  곧 출시될 문서들
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                    <h4 className="font-semibold text-purple-900 mb-2">배당금 명세서</h4>
                    <p className="text-sm text-purple-700">월별 배당금 지급 내역서</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg">
                    <h4 className="font-semibold text-indigo-900 mb-2">세무 신고서</h4>
                    <p className="text-sm text-indigo-700">투자 소득 세무 신고용 서류</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg">
                    <h4 className="font-semibold text-pink-900 mb-2">투자 현황 보고서</h4>
                    <p className="text-sm text-pink-700">연간 투자 성과 종합 보고서</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg">
                    <h4 className="font-semibold text-teal-900 mb-2">환경 기여 증서</h4>
                    <p className="text-sm text-teal-700">탄소 절감 기여도 인증서</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </InteractiveCard>
        </StaggerItem>
      </div>
    </PageTransition>
  )
}