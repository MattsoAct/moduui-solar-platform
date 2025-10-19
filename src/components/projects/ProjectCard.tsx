import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Progress } from '@/components/ui/Progress'
import { Button } from '@/components/ui/Button'
import { InteractiveCard, FloatingCard } from '@/components/ui/InteractiveCard'
import { HoverReveal, GlowOnHover } from '@/components/ui/MicroInteractions'
import { formatCurrency, formatNumber } from '@/utils/format'
import { ProjectWithStats } from '@/types'

interface ProjectCardProps {
  project: ProjectWithStats
}

export function ProjectCard({ project }: ProjectCardProps) {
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

  const isInvestable = project.status === 'RECRUITING' && project.fundingProgress < 100

  return (
    <InteractiveCard
      hoverScale={1.03}
      glowEffect={isInvestable}
      tiltEffect={true}
      className="h-full"
    >
      <Card className="h-full flex flex-col border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader className="relative overflow-hidden">
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-green-50 opacity-50" />
          
          <div className="relative z-10">
            <div className="flex items-start justify-between">
              <HoverReveal
                revealContent={
                  <CardTitle className="text-lg line-clamp-2 text-blue-600 font-bold">
                    {project.name}
                  </CardTitle>
                }
              >
                <CardTitle className="text-lg line-clamp-2">{project.name}</CardTitle>
              </HoverReveal>
              <FloatingCard floatHeight={5} duration={2}>
                {getStatusBadge(project.status)}
              </FloatingCard>
            </div>
            <div className="flex items-center text-sm text-gray-600 mt-2">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {project.location}
            </div>
          </div>
        </CardHeader>

      <CardContent className="flex-1">
        {project.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-3">
            {project.description}
          </p>
        )}

        <div className="space-y-3">
          {/* Funding Progress */}
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-600">모집 진행률</span>
              <span className="font-medium">{project.fundingProgress.toFixed(1)}%</span>
            </div>
            <Progress value={project.fundingProgress} showLabel={false} />
          </div>

          {/* Investment Details */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-600">목표 금액</div>
              <div className="font-semibold text-gray-900">
                {formatCurrency(project.targetAmount)}
              </div>
            </div>
            <div>
              <div className="text-gray-600">현재 금액</div>
              <div className="font-semibold text-blue-600">
                {formatCurrency(project.currentAmount)}
              </div>
            </div>
            <div>
              <div className="text-gray-600">발전 용량</div>
              <div className="font-semibold text-gray-900">
                {formatNumber(Number(project.capacityKw))}kW
              </div>
            </div>
            <div>
              <div className="text-gray-600">예상 수익률</div>
              <div className="font-semibold text-green-600">
                {project.expectedReturnRate}%
              </div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="flex justify-between text-sm pt-2 border-t">
            <span className="text-gray-600">
              참여자 {formatNumber(project.investorCount)}명
            </span>
            <span className="text-gray-600">
              {project.investmentPeriodMonths}개월
            </span>
          </div>
        </div>
      </CardContent>

        <CardFooter className="pt-4">
          <div className="w-full space-y-2">
            <Link href={`/projects/${project.id}`} className="block w-full">
              <GlowOnHover glowColor="blue">
                <Button variant="outline" className="w-full transition-all duration-300 hover:scale-105">
                  자세히 보기
                </Button>
              </GlowOnHover>
            </Link>
            {isInvestable && (
              <Link href={`/projects/${project.id}/invest`} className="block w-full">
                <GlowOnHover glowColor="green">
                  <Button className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 transition-all duration-300 hover:scale-105">
                    투자하기
                  </Button>
                </GlowOnHover>
              </Link>
            )}
          </div>
        </CardFooter>
      </Card>
    </InteractiveCard>
  )
}