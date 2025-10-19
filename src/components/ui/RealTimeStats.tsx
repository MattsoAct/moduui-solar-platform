'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { CountUpNumber } from './CountUpNumber'

interface StatData {
  value: number
  label: string
  increase?: number
  suffix?: string
  icon?: string
  color?: 'blue' | 'green' | 'yellow' | 'teal'
  description?: string
}

interface RealTimeStatsProps {
  stats: StatData[]
  className?: string
}

export function RealTimeStats({ stats, className = '' }: RealTimeStatsProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
  }, [])

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'text-[#00B4D8]'
      case 'green':
        return 'text-[#06D6A0]'
      case 'yellow':
        return 'text-[#FFB703]'
      case 'teal':
        return 'text-[#0096C7]'
      default:
        return 'text-[#00B4D8]'
    }
  }

  const getBackgroundClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'from-blue-50 to-cyan-50'
      case 'green':
        return 'from-green-50 to-emerald-50'
      case 'yellow':
        return 'from-yellow-50 to-orange-50'
      case 'teal':
        return 'from-teal-50 to-cyan-50'
      default:
        return 'from-blue-50 to-cyan-50'
    }
  }

  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-6 ${className}`}>
      {stats.map((stat, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.6 }}
          className={`bg-gradient-to-br ${getBackgroundClasses(stat.color || 'blue')} rounded-2xl p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
        >
          {/* Icon */}
          {stat.icon && (
            <div className="text-4xl mb-3">
              {stat.icon}
            </div>
          )}

          {/* Main Value */}
          <div className={`text-3xl md:text-4xl font-bold mb-2 ${getColorClasses(stat.color || 'blue')}`}>
            {isVisible && (
              <CountUpNumber 
                value={stat.value} 
                suffix={stat.suffix || ''} 
                duration={2000}
              />
            )}
          </div>

          {/* Label */}
          <div className="text-sm font-medium text-gray-700 mb-2">
            {stat.label}
          </div>

          {/* Increase Indicator */}
          {stat.increase && (
            <motion.div 
              className="flex items-center justify-center text-[#06D6A0] text-sm font-medium"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 + 0.5 }}
            >
              <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              +{stat.increase.toLocaleString()}
            </motion.div>
          )}

          {/* Description */}
          {stat.description && (
            <div className="text-xs text-gray-600 mt-2">
              {stat.description}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  )
}

export function ImpactStats({ className = '' }: { className?: string }) {
  const impactStats: StatData[] = [
    {
      value: 150,
      label: '총 투자금액',
      suffix: '억원',
      increase: 2500000,
      icon: '💰',
      color: 'blue'
    },
    {
      value: 1250,
      label: '조합원 수',
      suffix: '명',
      increase: 15,
      icon: '👥',
      color: 'teal'
    },
    {
      value: 25.6,
      label: '총 발전 용량',
      suffix: 'MW',
      increase: 2.1,
      icon: '⚡',
      color: 'yellow'
    },
    {
      value: 1240,
      label: 'CO₂ 감축량',
      suffix: '톤',
      icon: '🌍',
      color: 'green',
      description: '약 56,000그루 🌲'
    }
  ]

  return <RealTimeStats stats={impactStats} className={className} />
}

export function EnvironmentalImpact({ className = '' }: { className?: string }) {
  const [co2Reduction] = useState(1240) // 톤
  const treeEquivalent = Math.floor(co2Reduction * 45) // 1톤 CO2 = 약 45그루

  return (
    <motion.div 
      className={`bg-gradient-to-br from-green-50 to-emerald-100 rounded-3xl p-8 ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <div className="text-center">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">
          우리가 만든 환경 변화
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          {/* 발전량 */}
          <div className="text-center">
            <div className="text-5xl mb-4">⚡</div>
            <div className="text-3xl font-bold text-[#FFB703] mb-2">
              <CountUpNumber value={45709} suffix="만kWh" />
            </div>
            <div className="text-sm text-gray-700">생산 발전량</div>
          </div>

          {/* CO2 감축 */}
          <div className="text-center">
            <div className="text-5xl mb-4">🌍</div>
            <div className="text-3xl font-bold text-[#06D6A0] mb-2">
              <CountUpNumber value={co2Reduction} suffix="톤" />
            </div>
            <div className="text-sm text-gray-700">CO₂ 감축량</div>
          </div>

          {/* 나무 효과 */}
          <div className="text-center">
            <div className="text-5xl mb-4">🌲</div>
            <div className="text-3xl font-bold text-[#38B000] mb-2">
              <CountUpNumber value={treeEquivalent} />
              <span className="text-lg">그루</span>
            </div>
            <div className="text-sm text-gray-700">나무 심기 효과</div>
            <div className="text-xs text-gray-600 mt-2">
              {co2Reduction}톤의 CO₂는<br/>
              약 {treeEquivalent.toLocaleString()}그루의 나무가<br/>
              1년간 흡수하는 양입니다
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}