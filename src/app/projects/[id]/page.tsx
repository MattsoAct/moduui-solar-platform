'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { Button } from '@/components/ui/Button'
import { InvestmentCalculator } from '@/components/projects/InvestmentCalculator'
import { formatCurrency, formatNumber } from '@/utils/format'
import { ProjectWithStats, ApiResponse } from '@/types'

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState<ProjectWithStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/projects/${params.id}`)
        const data: ApiResponse<ProjectWithStats> = await response.json()

        if (data.success && data.data) {
          setProject(data.data)
          setError(null)
        } else {
          setError(data.error?.message || 'Failed to fetch project')
        }
      } catch (err) {
        setError('Network error occurred')
        console.error('Error fetching project:', err)
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchProject()
    }
  }, [params.id])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'RECRUITING':
        return <Badge variant="info">모집중</Badge>
      case 'FUNDING_COMPLETE':
        return <Badge variant="success">모집완료</Badge>
      case 'UNDER_CONSTRUCTION':
        return <Badge variant="warning">건설중</Badge>
      case 'OPERATING':
        return <Badge variant="success">운영중</Badge>
      case 'COMPLETED':
        return <Badge variant="default">완료</Badge>
      case 'CANCELLED':
        return <Badge variant="error">취소</Badge>
      default:
        return <Badge variant="default">{status}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-8"></div>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-lg p-6">
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">프로젝트를 찾을 수 없습니다</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => router.back()}>돌아가기</Button>
        </div>
      </div>
    )
  }

  const isInvestable = project.status === 'RECRUITING' && project.fundingProgress < 100

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-gray-900">홈</Link>
            <span>/</span>
            <Link href="/projects" className="hover:text-gray-900">투자 프로젝트</Link>
            <span>/</span>
            <span className="text-gray-900">{project.name}</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {project.location}
                </div>
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {formatNumber(Number(project.capacityKw))}kW
                </div>
              </div>
            </div>
            {getStatusBadge(project.status)}
          </div>

          {/* Funding Progress */}
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg font-semibold">모집 현황</span>
              <span className="text-2xl font-bold text-blue-600">
                {project.fundingProgress.toFixed(1)}%
              </span>
            </div>
            <Progress value={project.fundingProgress} className="mb-4" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(project.currentAmount)}
                </div>
                <div className="text-sm text-gray-600">현재 모집액</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(project.targetAmount)}
                </div>
                <div className="text-sm text-gray-600">목표 금액</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {project.expectedReturnRate}%
                </div>
                <div className="text-sm text-gray-600">예상 수익률</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {formatNumber(project.investorCount)}명
                </div>
                <div className="text-sm text-gray-600">참여 투자자</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Project Description */}
            <Card>
              <CardHeader>
                <CardTitle>프로젝트 소개</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed">
                  {project.description || '프로젝트 설명이 준비 중입니다.'}
                </p>
              </CardContent>
            </Card>

            {/* Project Details */}
            <Card>
              <CardHeader>
                <CardTitle>프로젝트 상세 정보</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">발전 용량</div>
                      <div className="font-semibold">{formatNumber(Number(project.capacityKw))}kW</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">투자 기간</div>
                      <div className="font-semibold">{project.investmentPeriodMonths}개월</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">예상 연 수익률</div>
                      <div className="font-semibold text-green-600">{project.expectedReturnRate}%</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">사업 시작일</div>
                      <div className="font-semibold">
                        {project.startDate ? new Date(project.startDate).toLocaleDateString('ko-KR') : '미정'}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">사업 종료일</div>
                      <div className="font-semibold">
                        {project.endDate ? new Date(project.endDate).toLocaleDateString('ko-KR') : '미정'}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">평균 투자 금액</div>
                      <div className="font-semibold">
                        {project.averageInvestment ? formatCurrency(project.averageInvestment) : '정보 없음'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Investments */}
            {project.recentInvestments && project.recentInvestments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>최근 투자 현황</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {project.recentInvestments.map((investment, index) => (
                      <div key={investment.id} className="flex justify-between items-center py-2 border-b last:border-b-0">
                        <div>
                          <div className="font-medium">{investment.memberName}</div>
                          <div className="text-sm text-gray-600">
                            {new Date(investment.date).toLocaleDateString('ko-KR')}
                          </div>
                        </div>
                        <div className="font-semibold text-blue-600">
                          {formatCurrency(investment.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Investment Calculator */}
            {isInvestable && (
              <InvestmentCalculator
                expectedReturnRate={project.expectedReturnRate}
                investmentPeriodMonths={project.investmentPeriodMonths}
              />
            )}

            {/* Investment Action */}
            <Card>
              <CardContent className="pt-6">
                {isInvestable ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-sm text-gray-600 mb-2">최소 투자 금액</div>
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(10000000)}
                      </div>
                    </div>
                    <Link href={`/projects/${project.id}/invest`} className="block">
                      <Button className="w-full" size="lg">
                        투자 신청하기
                      </Button>
                    </Link>
                    <div className="text-xs text-gray-500 text-center">
                      투자 신청 후 심사를 거쳐 승인됩니다.
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="text-gray-600 mb-4">
                      {project.status === 'FUNDING_COMPLETE' && '모집이 완료된 프로젝트입니다.'}
                      {project.status === 'UNDER_CONSTRUCTION' && '현재 건설 중인 프로젝트입니다.'}
                      {project.status === 'OPERATING' && '현재 운영 중인 프로젝트입니다.'}
                      {project.status === 'COMPLETED' && '완료된 프로젝트입니다.'}
                      {project.status === 'CANCELLED' && '취소된 프로젝트입니다.'}
                    </div>
                    <Button variant="outline" className="w-full" disabled>
                      투자 불가
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Project Info */}
            <Card>
              <CardHeader>
                <CardTitle>프로젝트 정보</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">프로젝트 ID</span>
                  <span className="font-mono text-sm">{project.id.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">등록일</span>
                  <span>{new Date(project.createdAt).toLocaleDateString('ko-KR')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">최종 수정일</span>
                  <span>{new Date(project.updatedAt).toLocaleDateString('ko-KR')}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}