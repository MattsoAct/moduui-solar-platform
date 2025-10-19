'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { InteractiveCard } from '@/components/ui/InteractiveCard'
import { CountUpNumber } from '@/components/ui/CountUpNumber'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'

interface AdminStats {
  totalMembers: number
  pendingMembers: number
  totalInvestments: number
  pendingInvestments: number
  totalProjects: number
  activeProjects: number
  totalAmount: number
  monthlyDividends: number
}

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login?redirect=/admin')
      return
    }

    // In production, check if user has admin role
    // if (user && user.role !== 'ADMIN') {
    //   router.push('/dashboard')
    //   return
    // }

    if (user) {
      loadStats()
    }
  }, [user, loading, router])

  const loadStats = async () => {
    try {
      setStatsLoading(true)
      const response = await fetch('/api/admin/stats')
      
      if (response.ok) {
        const data = await response.json()
        setStats(data.stats)
      } else {
        console.error('Failed to load admin stats')
      }
    } catch (error) {
      console.error('Error loading admin stats:', error)
    } finally {
      setStatsLoading(false)
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">관리자 페이지를 불러오는 중...</p>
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
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
                    관리자 대시보드
                  </h1>
                  <p className="text-gray-600">
                    모두의 태양광 플랫폼 관리 및 모니터링
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-700">관리자</span>
                </div>
              </div>
            </StaggerItem>
          </StaggerContainer>

          {/* Stats Overview */}
          {statsLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            <StaggerContainer className="grid md:grid-cols-4 gap-6 mb-8">
              <StaggerItem>
                <InteractiveCard hoverScale={1.02} glowEffect={true}>
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600 mb-1">
                          <CountUpNumber value={stats?.totalMembers || 0} />
                        </div>
                        <div className="text-sm text-gray-600">총 조합원</div>
                        {stats?.pendingMembers && stats.pendingMembers > 0 && (
                          <div className="text-xs text-orange-600 mt-1">
                            {stats.pendingMembers}명 승인 대기
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </InteractiveCard>
              </StaggerItem>

              <StaggerItem>
                <InteractiveCard hoverScale={1.02} glowEffect={true}>
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600 mb-1">
                          <CountUpNumber value={stats?.totalInvestments || 0} />
                        </div>
                        <div className="text-sm text-gray-600">총 투자 건수</div>
                        {stats?.pendingInvestments && stats.pendingInvestments > 0 && (
                          <div className="text-xs text-orange-600 mt-1">
                            {stats.pendingInvestments}건 검토 중
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </InteractiveCard>
              </StaggerItem>

              <StaggerItem>
                <InteractiveCard hoverScale={1.02} glowEffect={true}>
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600 mb-1">
                          <CountUpNumber value={stats?.totalProjects || 0} />
                        </div>
                        <div className="text-sm text-gray-600">총 프로젝트</div>
                        <div className="text-xs text-green-600 mt-1">
                          {stats?.activeProjects || 0}개 운영 중
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </InteractiveCard>
              </StaggerItem>

              <StaggerItem>
                <InteractiveCard hoverScale={1.02} glowEffect={true}>
                  <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600 mb-1">
                          <CountUpNumber value={stats?.totalAmount || 0} suffix="억" />
                        </div>
                        <div className="text-sm text-gray-600">총 투자금액</div>
                        <div className="text-xs text-blue-600 mt-1">
                          월 {stats?.monthlyDividends || 0}만원 배당
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </InteractiveCard>
              </StaggerItem>
            </StaggerContainer>
          )}

          {/* Quick Actions */}
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StaggerItem>
              <InteractiveCard hoverScale={1.03}>
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      조합원 관리
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      조합원 신청 검토, 승인 및 회원 정보를 관리합니다.
                    </p>
                    <Link href="/admin/members">
                      <Button className="w-full">
                        조합원 관리하기
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.03}>
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-600 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      투자 관리
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      투자 신청 검토, 승인 및 투자 현황을 관리합니다.
                    </p>
                    <Link href="/admin/investments">
                      <Button className="w-full">
                        투자 관리하기
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.03}>
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      프로젝트 관리
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      태양광 프로젝트 등록, 수정 및 상태를 관리합니다.
                    </p>
                    <Link href="/admin/projects">
                      <Button className="w-full">
                        프로젝트 관리하기
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.03}>
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                      </div>
                      배당금 관리
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      월별 배당금 계산, 지급 및 내역을 관리합니다.
                    </p>
                    <Link href="/admin/dividends">
                      <Button className="w-full">
                        배당금 관리하기
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.03}>
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4 19h6v-2H4v2zM4 15h8v-2H4v2zM4 11h10V9H4v2zM4 7h12V5H4v2z" />
                        </svg>
                      </div>
                      알림 관리
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      시스템 알림 발송 및 알림 템플릿을 관리합니다.
                    </p>
                    <Link href="/admin/notifications">
                      <Button className="w-full">
                        알림 관리하기
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>

            <StaggerItem>
              <InteractiveCard hoverScale={1.03}>
                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm h-full">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg mr-3 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      시스템 모니터링
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">
                      시스템 상태, 로그 및 성능을 모니터링합니다.
                    </p>
                    <Link href="/admin/system">
                      <Button className="w-full">
                        시스템 모니터링
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </InteractiveCard>
            </StaggerItem>
          </StaggerContainer>

          {/* Recent Activities */}
          <StaggerItem>
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg mr-3 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  최근 활동
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">새로운 조합원 가입 신청</span>
                    </div>
                    <span className="text-xs text-gray-500">5분 전</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">투자 신청 접수</span>
                    </div>
                    <span className="text-xs text-gray-500">12분 전</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">배당금 지급 완료</span>
                    </div>
                    <span className="text-xs text-gray-500">1시간 전</span>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">새 프로젝트 등록</span>
                    </div>
                    <span className="text-xs text-gray-500">2시간 전</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        </div>
      </div>
    </PageTransition>
  )
}