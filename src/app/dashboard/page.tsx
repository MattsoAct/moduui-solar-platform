'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { InteractiveCard, FloatingCard } from '@/components/ui/InteractiveCard'
import { CountUpNumber } from '@/components/ui/CountUpNumber'
import { DocumentCenter } from '@/components/ui/DocumentCenter'
import { InvestmentHistory } from '@/components/dashboard/InvestmentHistory'
import { DividendHistory } from '@/components/dashboard/DividendHistory'
import { ProfileManagement } from '@/components/dashboard/ProfileManagement'
import { useDashboard } from '@/hooks/useDashboard'
import { formatCurrency } from '@/utils/format'
import Link from 'next/link'

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const { data: dashboardData, loading: dashboardLoading } = useDashboard()
  const [activeTab, setActiveTab] = useState('overview')

  if (authLoading || dashboardLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">대시보드를 불러오는 중...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">로그인이 필요합니다</h2>
          <p className="text-gray-600 mb-4">대시보드를 이용하려면 로그인해주세요.</p>
          <Link href="/auth/login">
            <Button>로그인하기</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <StaggerContainer className="mb-8">
            <StaggerItem>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
                안녕하세요, {dashboardData?.user?.member?.name || user?.email}님!
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="text-gray-600">
                모두의 태양광 투자 현황을 확인하고 관리하세요.
              </p>
            </StaggerItem>
          </StaggerContainer>

          {/* Navigation Tabs */}
          <StaggerItem>
            <div className="flex flex-wrap gap-2 mb-8">
              {[
                { id: 'overview', label: '개요', icon: '📊' },
                { id: 'investments', label: '투자 내역', icon: '💰' },
                { id: 'dividends', label: '배당금', icon: '💸' },
                { id: 'documents', label: '문서', icon: '📄' },
                { id: 'profile', label: '프로필', icon: '👤' }
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'default' : 'outline'}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-2"
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </Button>
              ))}
            </div>
          </StaggerItem>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <>
              {/* Member Info */}
              {dashboardData?.user?.member && (
                <StaggerItem>
                  <InteractiveCard hoverScale={1.02} className="mb-8">
                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <FloatingCard floatHeight={3} duration={2}>
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-full mr-3"></div>
                          </FloatingCard>
                          조합원 정보
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <div className="text-sm text-gray-600 mb-1">조합원 번호</div>
                            <div className="font-semibold">{dashboardData.user.member.memberNumber}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600 mb-1">이름</div>
                            <div className="font-semibold">{dashboardData.user.member.name}</div>
                          </div>
                          <div>
                            <div className="text-sm text-gray-600 mb-1">상태</div>
                            <div className="font-semibold">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                dashboardData.user.member.status === 'ACTIVE' 
                                  ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800' 
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {dashboardData.user.member.status === 'ACTIVE' ? '활성' : dashboardData.user.member.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
              )}

              {/* Quick Stats */}
              <StaggerContainer className="grid md:grid-cols-4 gap-6 mb-8">
                <StaggerItem>
                  <InteractiveCard hoverScale={1.05} glowEffect={true}>
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600 mb-1">
                            <CountUpNumber value={dashboardData?.stats?.totalInvestmentAmount || 0} suffix="원" />
                          </div>
                          <div className="text-sm text-gray-600">총 투자 금액</div>
                        </div>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
                
                <StaggerItem>
                  <InteractiveCard hoverScale={1.05} glowEffect={true}>
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600 mb-1">
                            <CountUpNumber value={dashboardData?.stats?.totalDividends || 0} suffix="원" />
                          </div>
                          <div className="text-sm text-gray-600">누적 배당금</div>
                        </div>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
                
                <StaggerItem>
                  <InteractiveCard hoverScale={1.05} glowEffect={true}>
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600 mb-1">
                            <CountUpNumber value={dashboardData?.stats?.activeInvestments || 0} />
                          </div>
                          <div className="text-sm text-gray-600">활성 투자</div>
                        </div>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
                
                <StaggerItem>
                  <InteractiveCard hoverScale={1.05} glowEffect={true}>
                    <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600 mb-1">
                            <CountUpNumber value={dashboardData?.stats?.totalDocuments || 0} />
                          </div>
                          <div className="text-sm text-gray-600">보유 증서</div>
                        </div>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
              </StaggerContainer>

              {/* Verification Status */}
              {dashboardData?.user && !dashboardData.user.isVerified && (
                <StaggerItem>
                  <InteractiveCard hoverScale={1.02} className="mb-6">
                    <Card className="border-0 shadow-lg bg-gradient-to-r from-orange-50 to-red-50 border-l-4 border-l-orange-500">
                      <CardContent className="pt-6">
                        <div className="flex items-start space-x-4">
                          <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-orange-900 mb-2">
                              본인인증이 필요합니다
                            </h3>
                            <p className="text-orange-800 mb-4">
                              투자 서비스를 이용하시려면 본인인증을 완료해주세요. 
                              안전한 투자를 위해 필수적인 절차입니다.
                            </p>
                            <Link href="/verification">
                              <Button className="bg-orange-600 hover:bg-orange-700 text-white">
                                본인인증 하기
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
              )}

              {/* Recent Activity */}
              {dashboardData?.recentInvestments && dashboardData.recentInvestments.length > 0 && (
                <StaggerItem>
                  <Card className="mb-6">
                    <CardHeader>
                      <CardTitle>최근 투자 내역</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {dashboardData.recentInvestments.slice(0, 3).map((investment) => (
                          <div key={investment.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                            <div>
                              <div className="font-semibold">{investment.projectName}</div>
                              <div className="text-sm text-gray-600">
                                {formatCurrency(investment.amount)} • {investment.status}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-green-600 font-semibold">
                                +{formatCurrency(investment.expectedMonthlyReturn)}/월
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <Button 
                        variant="outline" 
                        className="w-full mt-4"
                        onClick={() => setActiveTab('investments')}
                      >
                        전체 투자 내역 보기
                      </Button>
                    </CardContent>
                  </Card>
                </StaggerItem>
              )}

              {/* Quick Actions */}
              <StaggerContainer className="grid md:grid-cols-2 gap-6">
                <StaggerItem>
                  <InteractiveCard hoverScale={1.03} glowEffect={true}>
                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg mr-3 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                          </div>
                          투자 시작하기
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4">
                          새로운 태양광 프로젝트에 투자하여 안정적인 수익을 얻어보세요.
                        </p>
                        {dashboardData?.user?.isVerified ? (
                          <Link href="/projects">
                            <Button className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300">
                              투자 프로젝트 보기
                            </Button>
                          </Link>
                        ) : (
                          <Button 
                            className="w-full" 
                            disabled
                            title="본인인증 후 이용 가능합니다"
                          >
                            투자 프로젝트 보기 (본인인증 필요)
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>

                <StaggerItem>
                  <InteractiveCard hoverScale={1.03}>
                    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mr-3 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          문서 센터
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4">
                          조합원증, 투자증서 등 필요한 문서를 다운로드하세요.
                        </p>
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => setActiveTab('documents')}
                        >
                          문서 다운로드
                        </Button>
                      </CardContent>
                    </Card>
                  </InteractiveCard>
                </StaggerItem>
              </StaggerContainer>
            </>
          )}

          {activeTab === 'investments' && (
            <InvestmentHistory />
          )}

          {activeTab === 'dividends' && (
            <DividendHistory />
          )}

          {activeTab === 'documents' && (
            <DocumentCenter />
          )}

          {activeTab === 'profile' && (
            <ProfileManagement />
          )}


        </div>
      </div>
    </PageTransition>
  )
}