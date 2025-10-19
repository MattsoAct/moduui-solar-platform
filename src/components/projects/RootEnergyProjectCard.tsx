'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatNumber } from '@/utils/format'
import { ProjectWithStats } from '@/types'

interface RootEnergyProjectCardProps {
  project: ProjectWithStats
  index?: number
}

export function RootEnergyProjectCard({ project, index = 0 }: RootEnergyProjectCardProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'RECRUITING':
        return (
          <Badge className="bg-gradient-to-r from-[#00B4D8] to-[#0096C7] text-white border-0">
            모집중
          </Badge>
        )
      case 'FUNDING_COMPLETE':
        return (
          <Badge className="bg-gradient-to-r from-[#06D6A0] to-[#38B000] text-white border-0">
            모집완료
          </Badge>
        )
      case 'UNDER_CONSTRUCTION':
        return (
          <Badge className="bg-gradient-to-r from-[#FFB703] to-[#FB8500] text-white border-0">
            건설중
          </Badge>
        )
      case 'OPERATING':
        return (
          <Badge className="bg-gradient-to-r from-[#06D6A0] to-[#38B000] text-white border-0">
            운영중
          </Badge>
        )
      default:
        return <Badge variant="default">{status}</Badge>
    }
  }

  const isInvestable = project.status === 'RECRUITING' && project.fundingProgress < 100

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6 }}
      className="group"
    >
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
        {/* Project Image */}
        <div className="relative h-48 bg-gradient-to-br from-[#00B4D8] via-[#0096C7] to-[#06D6A0] overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          
          {/* Status Badge */}
          <div className="absolute top-4 right-4 z-10">
            {getStatusBadge(project.status)}
          </div>

          {/* Project Info Overlay */}
          <div className="absolute bottom-4 left-4 text-white z-10">
            <h3 className="text-lg font-bold mb-1 line-clamp-2">
              {project.name}
            </h3>
            <div className="flex items-center text-sm opacity-90">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {project.location}
            </div>
          </div>

          {/* Decorative Pattern */}
          <div 
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.2'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: '30px 30px'
            }}
          ></div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Description */}
          {project.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {project.description}
            </p>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-3 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">목표금액</div>
              <div className="font-bold text-[#00B4D8] text-sm">
                {formatCurrency(project.targetAmount)}
              </div>
            </div>
            <div className="text-center p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">예상 수익률</div>
              <div className="font-bold text-[#06D6A0] text-sm">
                {project.expectedReturnRate}%
              </div>
            </div>
            <div className="text-center p-3 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">발전용량</div>
              <div className="font-bold text-[#FFB703] text-sm">
                {formatNumber(Number(project.capacityKw))}kW
              </div>
            </div>
            <div className="text-center p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
              <div className="text-xs text-gray-600 mb-1">투자기간</div>
              <div className="font-bold text-purple-600 text-sm">
                {project.investmentPeriodMonths}개월
              </div>
            </div>
          </div>

          {/* Progress Section */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">모집 진행률</span>
              <span className="font-semibold text-[#00B4D8]">
                {project.fundingProgress.toFixed(1)}%
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-[#00B4D8] to-[#06D6A0] rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${project.fundingProgress}%` }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: index * 0.1 + 0.5 }}
              />
            </div>
            
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{formatCurrency(project.currentAmount)}</span>
              <span>참여자 {formatNumber(project.investorCount)}명</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            <Link href={`/projects/${project.id}`} className="block w-full">
              <Button 
                variant="outline" 
                className="w-full border-[#00B4D8] text-[#00B4D8] hover:bg-[#00B4D8] hover:text-white transition-all duration-300"
              >
                자세히 보기
              </Button>
            </Link>
            
            {isInvestable && (
              <Link href={`/projects/${project.id}/invest`} className="block w-full">
                <Button className="w-full bg-gradient-to-r from-[#00B4D8] to-[#0096C7] hover:from-[#0096C7] hover:to-[#0077B6] text-white transition-all duration-300 shadow-lg hover:shadow-xl">
                  투자하기
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}