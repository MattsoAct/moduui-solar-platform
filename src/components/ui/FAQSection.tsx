'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface FAQItem {
  question: string
  answer: string
}

interface FAQSectionProps {
  faqs: FAQItem[]
  className?: string
}

export function FAQSection({ faqs, className = '' }: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <div className={`max-w-4xl mx-auto ${className}`}>
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-[#00B4D8] to-[#0096C7] bg-clip-text text-transparent mb-4">
          자주 묻는 질문
        </h2>
        <p className="text-gray-600">
          모두의 태양광에 대해 궁금한 점들을 확인해보세요
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            {/* Question */}
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full px-6 py-5 text-left flex items-center justify-between hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="flex items-start">
                <span className="text-[#00B4D8] font-bold text-lg mr-3 mt-0.5">Q.</span>
                <span className="font-semibold text-gray-900 text-lg leading-relaxed">
                  {faq.question}
                </span>
              </div>
              <motion.div
                animate={{ rotate: openIndex === index ? 180 : 0 }}
                transition={{ duration: 0.3 }}
                className="flex-shrink-0 ml-4"
              >
                <svg 
                  className="w-6 h-6 text-[#00B4D8]" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M19 9l-7 7-7-7" 
                  />
                </svg>
              </motion.div>
            </button>

            {/* Answer */}
            <AnimatePresence>
              {openIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6">
                    <div className="flex items-start">
                      <span className="text-[#06D6A0] font-bold text-lg mr-3 mt-0.5">A.</span>
                      <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function DefaultFAQSection({ className = '' }: { className?: string }) {
  const defaultFAQs: FAQItem[] = [
    {
      question: '투자 수익에 대한 세금은 어떻게 되나요?',
      answer: `투자 수익금은 현행 세법에 따라 이자소득으로 간주하여 소득세(14%) 및 지방소득세(1.4%), 총 15.4%의 세율이 적용되며, 세금은 원천징수됩니다.

다만, 연간 이자소득이 2,000만원 이하인 경우 14% 세율이 적용되고, 2,000만원을 초과하는 경우 초과분에 대해서는 25%의 세율이 적용됩니다.`
    },
    {
      question: '최소 투자 금액은 얼마인가요?',
      answer: `모두의 태양광은 협동조합 방식으로 운영되며, 최소 투자 금액은 1,000만원입니다.

이는 조합원 출자금 100만원과 조합원 차입금 900만원으로 구성됩니다. 투자 금액이 클수록 더 많은 배당금을 받을 수 있습니다.`
    },
    {
      question: '투자 기간은 얼마나 되나요?',
      answer: `일반적으로 태양광 발전소의 투자 기간은 15-20년입니다.

발전소 건설 완료 후부터 매월 배당금을 지급받으며, 투자 기간 동안 안정적인 수익을 얻을 수 있습니다. 중도 해지도 가능하지만, 일정한 수수료가 발생할 수 있습니다.`
    },
    {
      question: '예상 수익률은 어느 정도인가요?',
      answer: `프로젝트별로 차이가 있지만, 일반적으로 연 6-8%의 수익률을 목표로 합니다.

수익률은 발전소의 위치, 용량, 전력 판매 가격 등에 따라 달라지며, 각 프로젝트 페이지에서 상세한 수익률 정보를 확인할 수 있습니다.`
    },
    {
      question: '투자금은 언제 회수할 수 있나요?',
      answer: `투자금은 투자 기간 만료 시 전액 회수됩니다.

중도 해지를 원하는 경우, 조합 총회의 승인을 받아 지분을 다른 조합원에게 양도하거나 조합에서 매입하는 방식으로 회수할 수 있습니다. 다만, 시장 상황에 따라 투자 원금보다 적은 금액으로 회수될 수 있습니다.`
    },
    {
      question: '조합원으로서 어떤 권리가 있나요?',
      answer: `조합원은 다음과 같은 권리를 가집니다:

• 총회 참석 및 의결권 행사
• 배당금 수령권
• 조합 운영 현황 열람권
• 임원 선출 참여권
• 조합 해산 시 잔여재산 분배권

또한 조합의 주요 의사결정에 참여하여 민주적으로 운영에 참여할 수 있습니다.`
    }
  ]

  return <FAQSection faqs={defaultFAQs} className={className} />
}