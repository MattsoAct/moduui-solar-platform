'use client'

import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { PageTransition } from '@/components/ui/PageTransition'

export default function ProjectsPage() {
  const [investmentAmount, setInvestmentAmount] = useState(10000000) // 1,000만원
  const [expandedSection, setExpandedSection] = useState<string | null>(null)

  const calculateReturn = (amount: number) => {
    return Math.round(amount * 0.07) // 7% 수익률
  }

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-gray-50 pb-24">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="space-y-12">
              {/* Hero Section */}
              <section className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden">
                <div className="relative z-10">
                  <div className="inline-block bg-yellow-400 text-blue-900 px-4 py-1 rounded-full text-sm font-bold mb-4">
                    모집 중 🔥
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold mb-4">
                    시민과 함께 만드는<br />
                    태양광 발전소
                  </h1>
                  <p className="text-lg opacity-90 mb-6">
                    한국사회연대경제 태양광 발전소 1호
                  </p>
                  <Button
                    size="lg"
                    className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 font-bold px-8 py-3 rounded-xl"
                    onClick={() => window.open('https://ksolar.mixon.io', '_blank', 'noopener,noreferrer')}
                  >
                    상품 가입하기
                  </Button>
                </div>
                <div className="absolute top-0 right-0 w-40 h-40 opacity-10">
                  <Image
                    src="/images/icon/icon_pannel.png"
                    alt=""
                    fill
                    className="object-contain"
                  />
                </div>
              </section>

              {/* Key Stats */}
              <section className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">3억원</div>
                    <div className="text-sm text-gray-600">목표 금액</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600 mb-1">연 6-8%</div>
                    <div className="text-sm text-gray-600">예상 수익률</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">127명</div>
                    <div className="text-sm text-gray-600">참여 인원</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold">모금 진행률</span>
                    <span className="font-bold text-blue-600">50%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '50%' }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full"
                    />
                  </div>
                  <div className="flex justify-between text-sm mt-2 text-gray-600">
                    <span>1.5억원 모금</span>
                    <span>목표: 3억원</span>
                  </div>
                </div>
              </section>

              {/* 수익 포인트 1 */}
              <section>
                <div className="inline-block bg-gray-900 text-white px-5 py-2 rounded-full text-sm font-bold mb-6">
                  수익 포인트 1
                </div>
                <h2 className="text-3xl font-bold mb-6">
                  새로운 투자 포트폴리오<br />
                  상향에 맞게 선택해요
                </h2>

                {/* Investment Slider */}
                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <div className="mb-6">
                    <label className="block text-lg font-bold mb-4">투자 금액</label>
                    <input
                      type="range"
                      min="1000000"
                      max="50000000"
                      step="1000000"
                      value={investmentAmount}
                      onChange={(e) => setInvestmentAmount(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      style={{
                        background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((investmentAmount - 1000000) / (50000000 - 1000000)) * 100}%, #e5e7eb ${((investmentAmount - 1000000) / (50000000 - 1000000)) * 100}%, #e5e7eb 100%)`
                      }}
                    />
                    <div className="flex justify-between text-sm text-gray-600 mt-2">
                      <span>100만원</span>
                      <span className="font-bold text-blue-600 text-xl">
                        {(investmentAmount / 10000).toLocaleString()}만원
                      </span>
                      <span>무제한</span>
                    </div>
                  </div>

                  {/* Product Comparison Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-center border-collapse">
                      <thead>
                        <tr className="bg-blue-600 text-white">
                          <th className="py-3 px-4 rounded-tl-lg">상품</th>
                          <th className="py-3 px-4">기간</th>
                          <th className="py-3 px-4">상품금리</th>
                          <th className="py-3 px-4 rounded-tr-lg">세후 수익</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        <tr className="border-b border-gray-100">
                          <td className="py-4 px-4 font-semibold text-blue-600">시민발전소Plus+</td>
                          <td className="py-4 px-4">3년</td>
                          <td className="py-4 px-4 font-bold">8%</td>
                          <td className="py-4 px-4 font-bold text-green-600">
                            {calculateReturn(investmentAmount).toLocaleString()}원
                          </td>
                        </tr>
                        <tr className="border-b border-gray-100">
                          <td className="py-4 px-4 font-semibold text-blue-600">시민발전소V+</td>
                          <td className="py-4 px-4">5년</td>
                          <td className="py-4 px-4 font-bold">7%</td>
                          <td className="py-4 px-4 font-bold text-green-600">
                            {Math.round(investmentAmount * 0.07).toLocaleString()}원
                          </td>
                        </tr>
                        <tr className="bg-gray-50">
                          <td className="py-4 px-4 font-semibold">시민발전소</td>
                          <td className="py-4 px-4">1년</td>
                          <td className="py-4 px-4 font-bold">6%</td>
                          <td className="py-4 px-4 font-bold text-green-600">
                            {Math.round(investmentAmount * 0.06).toLocaleString()}원
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-sm text-gray-600 mt-4">
                    * 모핏 상품은 상품금리(기본금리, 보너스금리), 이벤트금리로 구성되며, 이벤트금리는 1년차만 지급됩니다.
                  </p>
                </div>
              </section>

              {/* 수익 포인트 2 */}
              <section>
                <div className="inline-block bg-gray-900 text-white px-5 py-2 rounded-full text-sm font-bold mb-6">
                  수익 포인트 2
                </div>
                <h2 className="text-3xl font-bold mb-6">
                  매월 이자 받는<br />
                  안정적인 수익
                </h2>

                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">💰</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">기본금리</h3>
                        <p className="text-gray-700 leading-relaxed">
                          모핏 발전소는 옥상 태양광으로 분류되어 전력 판매 시 1.5배의 가중치가 적용됩니다.
                          한전 자회사와는 가중치가 반영된 높은 단가로 20년간 *고정가격계약을 맺으며,
                          해당 단가를 기준으로 기본 금리가 산정됩니다.
                        </p>
                        <button className="text-blue-600 text-sm mt-2 font-semibold">
                          고정가격계약 : 발전소 건설 당시 에너지 가격으로 체결 →
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-2xl">🎁</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-lg mb-2">
                          보너스 금리
                          <span className="ml-2 bg-blue-600 text-white px-3 py-1 rounded-full text-xs">선착순</span>
                        </h3>
                        <p className="text-gray-700 leading-relaxed">
                          사업 초기 195원으로 설정했던 *에너지 가격이 24년 5월 기준 244원으로 상승하여
                          1년간 보너스 금리를 지급합니다.
                        </p>
                        <button className="text-blue-600 text-sm mt-2 font-semibold">
                          에너지 가격 : SMP + REC*1.5<br />
                          1년차 이후 보너스 금리 재산정 →
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 안심 포인트 1 */}
              <section>
                <div className="inline-block bg-blue-500 text-white px-5 py-2 rounded-full text-sm font-bold mb-6">
                  안심 포인트 1
                </div>
                <h2 className="text-3xl font-bold mb-6">
                  매월 이자 받는 재테크 모핏<br />
                  누적투자금액 3,800억 돌파
                </h2>
                <p className="text-gray-700 text-lg mb-8">
                  2020년 사업 개시부터 빠르게 성장하고 있어요
                </p>

                <div className="bg-white rounded-2xl p-8 shadow-sm">
                  <div className="relative h-64 mb-6">
                    <div className="absolute bottom-0 left-0 right-0 flex items-end justify-around gap-4">
                      <div className="flex-1 text-center">
                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: '30%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.2 }}
                          className="bg-blue-300 rounded-t-lg mx-auto relative"
                        >
                          <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 font-bold text-lg">344억</span>
                        </motion.div>
                        <div className="mt-2 text-sm text-gray-600">23년 6월</div>
                      </div>
                      <div className="flex-1 text-center">
                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: '60%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.4 }}
                          className="bg-blue-500 rounded-t-lg mx-auto relative"
                        >
                          <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 font-bold text-lg">1,000억</span>
                        </motion.div>
                        <div className="mt-2 text-sm text-gray-600">23년 12월</div>
                      </div>
                      <div className="flex-1 text-center">
                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: '100%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, delay: 0.6 }}
                          className="bg-blue-700 rounded-t-lg mx-auto relative"
                        >
                          <span className="absolute -top-8 left-1/2 transform -translate-x-1/2 font-bold text-xl">3,800억</span>
                        </motion.div>
                        <div className="mt-2 text-sm text-gray-600">25년 9월</div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 안심 포인트 2 */}
              <section>
                <div className="inline-block bg-blue-500 text-white px-5 py-2 rounded-full text-sm font-bold mb-6">
                  안심 포인트 2
                </div>
                <h2 className="text-3xl font-bold mb-6">
                  이자 지급률은 100%<br />
                  약속한 수익을 안정적으로
                </h2>
                <p className="text-gray-700 text-lg mb-8">
                  지금까지 총 *397억 원의 이자,<br />
                  948억 원의 원금이 지급되었어요
                </p>

                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8">
                  <div className="text-center mb-4">
                    <div className="text-sm text-gray-600 mb-2">25년 9월 기준</div>
                  </div>
                  <div className="flex justify-center items-center gap-8">
                    <div className="text-center">
                      <div className="text-3xl mb-2">💙</div>
                      <div className="text-sm text-gray-600 mb-1">세후 수익률</div>
                      <div className="text-2xl font-bold">7.2%</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl mb-2">👍</div>
                      <div className="text-sm text-gray-600 mb-1">이자 지급률</div>
                      <div className="text-2xl font-bold text-blue-600">100%</div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 안심 포인트 3 */}
              <section>
                <div className="inline-block bg-blue-500 text-white px-5 py-2 rounded-full text-sm font-bold mb-6">
                  안심 포인트 3
                </div>
                <h2 className="text-3xl font-bold mb-6">
                  글로벌 기업과 20년간 계약하여<br />
                  안정적인 판매처 확보
                </h2>
                <p className="text-gray-700 text-lg mb-8">
                  내가 생산한 전기는 한전과 대기업에 판매되어 매월 부수입 처럼 들어와요
                </p>

                <div className="bg-white rounded-2xl p-8 shadow-sm flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-32 h-32 mx-auto mb-4 relative">
                      <div className="w-full h-full rounded-full bg-red-600 flex items-center justify-center">
                        <span className="text-white font-bold text-lg">한국전력공사</span>
                      </div>
                    </div>
                    <p className="font-semibold">20년 장기 전력 판매 계약</p>
                  </div>
                </div>
              </section>

              {/* 모핏 Tip */}
              <section>
                <div className="inline-block bg-red-500 text-white px-5 py-2 rounded-full text-sm font-bold mb-6">
                  모핏 Tip
                </div>
                <h2 className="text-3xl font-bold mb-6">
                  매월 이자 받는 모핏<br />
                  이런 분들에게 추천해요!
                </h2>

                <div className="space-y-4">
                  {[
                    { icon: '💬', text: '예금, 적금, 주식, 코인, 채권 등 뻔한 재테크 말고 새로운 재테크 없을까? 고민 중이신 분!' },
                    { icon: '📅', text: '월급처럼 따박 따박 들어오는 부수입을 찾고 계시는 분!' },
                    { icon: '🏠', text: '은퇴를 앞두고 매월 고정적인 생활비가 필요하신 분!' },
                    { icon: '📈', text: '3천만원, 5천만원 목돈 굴려서 1억 만들기 도전하실 분!' },
                    { icon: '💼', text: '투자 포트폴리오에 아직 모핏이 없으신 분!' }
                  ].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="bg-white rounded-2xl p-6 shadow-sm flex items-start gap-4"
                    >
                      <div className="text-3xl flex-shrink-0">{item.icon}</div>
                      <p className="text-gray-700 leading-relaxed">{item.text}</p>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* 모핏이란 */}
              <section className="bg-white rounded-2xl p-8 shadow-sm">
                <h2 className="text-2xl font-bold mb-6 text-center">
                  <span className="text-blue-600">모핏</span>이란?
                </h2>
                <p className="text-gray-700 leading-relaxed text-center mb-6">
                  투자 금액으로 태양광 발전소를 짓고 전력을 판매하여 매월 발전 수익을 지급해 드리는 상품으로,
                  현재 고객님들의 참여로 지어진 전국 발전소는 총 2,837개소입니다.
                </p>
                <div className="text-sm text-gray-600 text-center mb-8">25년 8월 기준</div>

                <div className="grid md:grid-cols-2 gap-4">
                  {[1, 2].map((num) => (
                    <div key={num} className="relative aspect-video rounded-xl overflow-hidden">
                      <Image
                        src={`/images/photo/photo (${num}).jpg`}
                        alt={`햇살그린발전소 ${num}`}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <p className="text-white font-semibold">햇살그린발전소 68호</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Expandable Sections */}
              <section className="space-y-4">
                <button
                  onClick={() => toggleSection('terms')}
                  className="w-full bg-white rounded-2xl p-6 shadow-sm flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-bold text-lg">상품구성</span>
                  <motion.span
                    animate={{ rotate: expandedSection === 'terms' ? 180 : 0 }}
                    className="text-2xl"
                  >
                    ✕
                  </motion.span>
                </button>
                {expandedSection === 'terms' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-white rounded-2xl p-6 shadow-sm"
                  >
                    <div className="space-y-4 text-gray-700">
                      <div>
                        <h4 className="font-bold mb-2">상품구성</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          <li>본 상품은 협동조합과 조합원간의 금전대차가맹인 조합원 차입금으로 구성됩니다.</li>
                          <li>구체적 금액은 10만원 단위로(최소 100만원부터) 원하시만큼 차입금 납입이 가능합니다.</li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-bold mb-2">계약기간</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                          <li>납입일부터 계약이 시작됩니다.</li>
                          <li>계약 만기일 1일부터 계약 만기일 20일까지 상환 또는 달력의 의사 표시가 없을 경우 자동재예치되며, 사전 안내 예정입니다.</li>
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                )}

                <button
                  onClick={() => toggleSection('docs')}
                  className="w-full bg-white rounded-2xl p-6 shadow-sm flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <span className="font-bold text-lg">사업설명서</span>
                  <motion.span
                    animate={{ rotate: expandedSection === 'docs' ? 180 : 0 }}
                    className="text-2xl"
                  >
                    ✕
                  </motion.span>
                </button>
                {expandedSection === 'docs' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-white rounded-2xl p-6 shadow-sm space-y-3"
                  >
                    {[
                      '햇살그린협동조합 정관',
                      '햇살그린협동조합 사업규정',
                      '모핏LIFE 사업규약',
                      '상품가입 유의사항',
                      '매월드림모핏 통합 상품설명서'
                    ].map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">📄</span>
                          <span className="font-medium">{doc}</span>
                        </div>
                        <button className="text-blue-600 font-semibold text-sm">보기</button>
                      </div>
                    ))}
                  </motion.div>
                )}
              </section>

              {/* Contact Section */}
              <section className="bg-white rounded-2xl p-8 shadow-sm">
                <div className="flex justify-around items-center">
                  <button className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                      <span className="text-3xl">😊</span>
                    </div>
                    <span className="text-sm font-medium">친구 추천</span>
                  </button>
                  <button className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                      <span className="text-3xl">💬</span>
                    </div>
                    <span className="text-sm font-medium">채팅상담</span>
                  </button>
                  <button className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                      <span className="text-3xl">📞</span>
                    </div>
                    <span className="text-sm font-medium">전화상담</span>
                  </button>
                </div>
              </section>
            </div>
        </div>

        {/* Fixed Bottom CTA */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
          <div className="container mx-auto px-4 py-4 max-w-4xl">
            <Button
              size="lg"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-4 rounded-2xl"
              onClick={() => window.open('https://ksolar.mixon.io', '_blank', 'noopener,noreferrer')}
            >
              상품 가입하기
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
