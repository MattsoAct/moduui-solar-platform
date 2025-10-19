'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'

export default function AboutPage() {
  const [expandedCard, setExpandedCard] = useState<string | null>(null)

  const toggleCard = (cardId: string) => {
    setExpandedCard(expandedCard === cardId ? null : cardId)
  }
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative py-32 px-4 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/photo/photo (2).jpg"
            alt="태양광 발전소"
            fill
            className="object-cover opacity-10"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/90 to-white"></div>
        </div>

        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="text-center mb-20">
            <div className="inline-flex items-center bg-blue-50 border border-blue-200 rounded-full px-5 py-2 mb-8">
              <Image
                src="/images/icon/icon_pannel.png"
                alt=""
                width={20}
                height={20}
                className="mr-2"
              />
              <span className="text-sm font-medium text-blue-700">모두의 태양광 소개</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              누구나 쉽고 안전하게<br />
              <span className="text-blue-600">태양광 에너지에 투자할 수 있도록</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              <span className="text-blue-600 font-semibold">모두의 태양광</span>은 소수의 발전 사업자만이 누리던 태양광 에너지 수익을 누구나<br />
              에너지 시장 투자를 가능하도록 만들어 안정적으로 수익을 얻을 수 있도록 돕고 있습니다.
            </p>
          </div>

          {/* 메인 카드 섹션 */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* 태양광 투자가 무엇인가요? */}
            <div
              className="group bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-8 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-blue-200 cursor-pointer"
              onClick={() => toggleCard('solar-investment')}
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Image
                      src="/images/icon/13.png"
                      alt=""
                      width={48}
                      height={48}
                      className="object-contain"
                    />
                  </div>
                  <svg
                    className={`w-6 h-6 text-blue-600 transition-transform duration-300 ${expandedCard === 'solar-investment' ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">태양광 투자가 무엇인가요?</h2>
                <p className="text-gray-700 text-lg leading-relaxed">
                  태양광 에너지에 투자하고<br />
                  수익을 가져가는 서비스에요.
                </p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'solar-investment' ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-blue-200">
                    <h3 className="font-bold text-lg text-gray-900 mb-3">상세 내용</h3>
                    <ul className="space-y-3 text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2 text-blue-600">•</span>
                        <span>협동조합 방식으로 소액 투자자도 참여 가능</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-blue-600">•</span>
                        <span>발전소 운영을 통한 안정적인 수익 창출</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-blue-600">•</span>
                        <span>정부 지원 정책(REC, SMP)으로 수익 보장</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-blue-600">•</span>
                        <span>20년 이상 장기 투자로 안정적인 배당 수령</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              {/* 태양광 패널 이미지 */}
              <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20">
                <Image
                  src="/images/illustrate/pannel_2.jpg"
                  alt=""
                  fill
                  className="object-cover rounded-tl-3xl"
                />
              </div>
            </div>

            {/* 어떻게 수익을 내나요? */}
            <div
              className="group bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-8 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-green-200 cursor-pointer"
              onClick={() => toggleCard('revenue-model')}
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Image
                      src="/images/illustrate/calculator_1.png"
                      alt=""
                      width={48}
                      height={48}
                      className="object-cover rounded-xl"
                    />
                  </div>
                  <svg
                    className={`w-6 h-6 text-green-600 transition-transform duration-300 ${expandedCard === 'revenue-model' ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">어떻게 수익을 내나요?</h2>
                <p className="text-gray-700 text-lg leading-relaxed">
                  크게 2가지 방법으로<br />
                  발전 수익을 내고 있어요.
                </p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'revenue-model' ? 'max-h-96 opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-green-200">
                    <h3 className="font-bold text-lg text-gray-900 mb-3">수익 구조</h3>
                    <div className="space-y-4 text-gray-700">
                      <div className="bg-white/60 rounded-lg p-4">
                        <h4 className="font-bold text-green-700 mb-2">1. 전력 판매 수익 (SMP)</h4>
                        <p className="text-sm">생산한 전기를 한국전력에 판매하여 얻는 기본 수익</p>
                      </div>
                      <div className="bg-white/60 rounded-lg p-4">
                        <h4 className="font-bold text-green-700 mb-2">2. 신재생 인증서 (REC)</h4>
                        <p className="text-sm">정부의 신재생에너지 의무할당제에 따른 추가 수익</p>
                      </div>
                      <p className="text-sm font-medium pt-2">💰 연평균 6-8%의 안정적인 수익률 달성</p>
                    </div>
                  </div>
                </div>
              </div>
              {/* 돈 이미지 */}
              <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20">
                <Image
                  src="/images/illustrate/pig_2.jpg"
                  alt=""
                  fill
                  className="object-cover rounded-tl-3xl"
                />
              </div>
            </div>
          </div>

          {/* 왜 태양광 에너지에 투자해야 하나요? */}
          <div
            className="group bg-gradient-to-r from-emerald-50 via-green-50 to-blue-50 rounded-3xl p-10 mb-16 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-emerald-200 cursor-pointer"
            onClick={() => toggleCard('why-solar')}
          >
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-6 max-w-3xl">
                <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform flex-shrink-0">
                  <Image
                    src="/images/illustrate/earth_2.jpg"
                    alt=""
                    width={60}
                    height={60}
                    className="object-cover rounded-xl"
                  />
                </div>
                <svg
                  className={`w-7 h-7 text-emerald-600 transition-transform duration-300 ${expandedCard === 'why-solar' ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">왜 태양광 에너지에 투자해야 하나요?</h2>
                <p className="text-xl text-gray-700 leading-relaxed">
                  2050년이 되면 전 세계 에너지의 50% 이상이 태양광에너지로 나올 거라고 해요.
                </p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'why-solar' ? 'max-h-[600px] opacity-100 mt-8' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-emerald-200">
                    <h3 className="font-bold text-xl text-gray-900 mb-4">미래 에너지 시장의 주역</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-white/70 rounded-xl p-5">
                        <div className="text-3xl mb-2">🌍</div>
                        <h4 className="font-bold text-emerald-700 mb-2">환경 보호</h4>
                        <p className="text-sm text-gray-600">온실가스 감축과 기후변화 대응에 직접 기여</p>
                      </div>
                      <div className="bg-white/70 rounded-xl p-5">
                        <div className="text-3xl mb-2">💡</div>
                        <h4 className="font-bold text-emerald-700 mb-2">에너지 자립</h4>
                        <p className="text-sm text-gray-600">화석연료 의존도를 줄이고 에너지 안보 강화</p>
                      </div>
                      <div className="bg-white/70 rounded-xl p-5">
                        <div className="text-3xl mb-2">📈</div>
                        <h4 className="font-bold text-emerald-700 mb-2">지속 성장</h4>
                        <p className="text-sm text-gray-600">정부 정책 지원으로 지속적인 시장 확대 전망</p>
                      </div>
                      <div className="bg-white/70 rounded-xl p-5">
                        <div className="text-3xl mb-2">💰</div>
                        <h4 className="font-bold text-emerald-700 mb-2">안정 수익</h4>
                        <p className="text-sm text-gray-600">20년 이상 장기 계약으로 예측 가능한 수익</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* 태양광 패널 이미지 */}
            <div className="absolute bottom-0 right-0 w-64 h-48 opacity-15">
              <Image
                src="/images/illustrate/roof_pannel_1.jpg"
                alt=""
                fill
                className="object-cover rounded-tl-3xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ 섹션 */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">개인 투자자들을 모집하는 이유는 무엇인가요?</h2>
            <p className="text-xl text-gray-600">
              과감한 재생에너지 전환을 위해서는 시장 참여자들을 많이 확보하는 것이 중요해요.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* 협동조합 형태로 운영하면 어떤 장점이 있나요? */}
            <div
              className="group bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-8 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-green-200 cursor-pointer"
              onClick={() => toggleCard('cooperative')}
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Image
                      src="/images/illustrate/file_3.jpg"
                      alt=""
                      width={48}
                      height={48}
                      className="object-cover rounded-xl"
                    />
                  </div>
                  <svg
                    className={`w-6 h-6 text-green-600 transition-transform duration-300 ${expandedCard === 'cooperative' ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">협동조합 형태로 운영하면<br />어떤 장점이 있나요?</h3>
                <p className="text-gray-700 text-lg">협동조합의 안정성에 주목했어요.</p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'cooperative' ? 'max-h-[500px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-green-200">
                    <h4 className="font-bold text-lg text-gray-900 mb-4">협동조합의 장점</h4>
                    <ul className="space-y-3 text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2 text-green-600">✓</span>
                        <span><strong>민주적 운영:</strong> 1인 1표 원칙으로 모든 조합원이 평등한 의결권</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-green-600">✓</span>
                        <span><strong>투명한 정보 공개:</strong> 정기 총회를 통한 경영 상황 보고 및 감사</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-green-600">✓</span>
                        <span><strong>공정한 수익 분배:</strong> 출자액에 비례한 배당금 지급</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-green-600">✓</span>
                        <span><strong>법적 보호:</strong> 협동조합기본법에 따른 안정적 운영</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              {/* 서류 이미지 */}
              <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20">
                <Image
                  src="/images/illustrate/doc_2.png"
                  alt=""
                  fill
                  className="object-cover rounded-tl-3xl"
                />
              </div>
            </div>

            {/* 왜 지상 대신 지붕에 발전소를 건설하나요? */}
            <div
              className="group bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-8 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-purple-200 cursor-pointer"
              onClick={() => toggleCard('rooftop')}
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Image
                      src="/images/illustrate/roof_pannel_2.jpg"
                      alt=""
                      width={48}
                      height={48}
                      className="object-cover rounded-xl"
                    />
                  </div>
                  <svg
                    className={`w-6 h-6 text-purple-600 transition-transform duration-300 ${expandedCard === 'rooftop' ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">왜 지상 대신 지붕에 발전소를<br />건설하나요?</h3>
                <p className="text-gray-700 text-lg">지붕 태양광 발전소는 여러 장점이 있어요.</p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'rooftop' ? 'max-h-[500px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-purple-200">
                    <h4 className="font-bold text-lg text-gray-900 mb-4">지붕 태양광의 장점</h4>
                    <ul className="space-y-3 text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2 text-purple-600">✓</span>
                        <span><strong>토지 비용 절감:</strong> 별도의 부지 매입 없이 기존 건물 활용</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-purple-600">✓</span>
                        <span><strong>환경 보호:</strong> 산림 훼손 없이 친환경적 발전 가능</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-purple-600">✓</span>
                        <span><strong>높은 발전 효율:</strong> 지상보다 먼지 적고 통풍 우수</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-purple-600">✓</span>
                        <span><strong>추가 수익:</strong> 건물주에게 임대료 지급으로 상생 구조</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              {/* 지붕 태양광 이미지 */}
              <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20">
                <Image
                  src="/images/photo/photo (4).jpg"
                  alt=""
                  fill
                  className="object-cover rounded-tl-3xl"
                />
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 사업 안정성은 어떻게 보장하나요? */}
            <div
              className="group bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl p-8 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-orange-200 cursor-pointer"
              onClick={() => toggleCard('stability')}
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Image
                      src="/images/illustrate/secure_1.jpg"
                      alt=""
                      width={48}
                      height={48}
                      className="object-cover rounded-xl"
                    />
                  </div>
                  <svg
                    className={`w-6 h-6 text-orange-600 transition-transform duration-300 ${expandedCard === 'stability' ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">사업 안정성은 어떻게 보장하나요?</h3>
                <p className="text-gray-700 text-lg">다양한 리스크에 어떻게<br />대비하고 있는지 설명해드릴게요.</p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'stability' ? 'max-h-[500px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-orange-200">
                    <h4 className="font-bold text-lg text-gray-900 mb-4">리스크 대비 방안</h4>
                    <ul className="space-y-3 text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2 text-orange-600">✓</span>
                        <span><strong>종합 보험 가입:</strong> 화재, 자연재해 등 각종 사고에 대비한 보험 완비</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-orange-600">✓</span>
                        <span><strong>전문 관리:</strong> 정기적인 점검과 유지보수로 최적 발전 효율 유지</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-orange-600">✓</span>
                        <span><strong>20년 장기 계약:</strong> 한국전력과의 장기 전력 판매 계약으로 안정적 수익</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-orange-600">✓</span>
                        <span><strong>정부 정책 지원:</strong> REC 제도 및 신재생에너지 의무할당제로 안정성 보장</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              {/* 보안 이미지 */}
              <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20">
                <Image
                  src="/images/illustrate/secure_2.jpg"
                  alt=""
                  fill
                  className="object-cover rounded-tl-3xl"
                />
              </div>
            </div>

            {/* 얼마나 투명하게 운영되나요? */}
            <div
              className="group bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-3xl p-8 relative overflow-hidden hover:shadow-2xl transition-all duration-300 border border-yellow-200 cursor-pointer"
              onClick={() => toggleCard('transparency')}
            >
              <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    <Image
                      src="/images/icon/10.png"
                      alt=""
                      width={48}
                      height={48}
                      className="object-contain"
                    />
                  </div>
                  <svg
                    className={`w-6 h-6 text-yellow-600 transition-transform duration-300 ${expandedCard === 'transparency' ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">얼마나 투명하게 운영되나요?</h3>
                <p className="text-gray-700 text-lg">정보 공개와 위험 감사로 투명성을 객관적으로 인정받았어요.</p>

                {/* 확장 컨텐츠 */}
                <div className={`transition-all duration-500 ease-in-out overflow-hidden ${expandedCard === 'transparency' ? 'max-h-[500px] opacity-100 mt-6' : 'max-h-0 opacity-0'}`}>
                  <div className="pt-6 border-t border-yellow-200">
                    <h4 className="font-bold text-lg text-gray-900 mb-4">투명한 운영 시스템</h4>
                    <ul className="space-y-3 text-gray-700">
                      <li className="flex items-start">
                        <span className="mr-2 text-yellow-600">✓</span>
                        <span><strong>실시간 모니터링:</strong> 발전량과 수익을 온라인으로 실시간 확인 가능</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-yellow-600">✓</span>
                        <span><strong>정기 감사:</strong> 외부 회계법인을 통한 정기적인 회계 감사 실시</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-yellow-600">✓</span>
                        <span><strong>총회 참여:</strong> 정기 총회에서 모든 경영 정보 공개 및 의결</span>
                      </li>
                      <li className="flex items-start">
                        <span className="mr-2 text-yellow-600">✓</span>
                        <span><strong>월별 리포트:</strong> 매월 발전 실적과 배당금 내역을 상세히 제공</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              {/* 문서 이미지 */}
              <div className="absolute bottom-0 right-0 w-32 h-32 opacity-20">
                <Image
                  src="/images/illustrate/file_2.jpg"
                  alt=""
                  fill
                  className="object-cover rounded-tl-3xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 투자 프로젝트 섹션 */}
      <section className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">투자 가능한 프로젝트</h2>
            <p className="text-xl text-gray-600">
              엄선된 태양광 발전소 프로젝트에 투자하여 안정적인 수익을 얻어보세요
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {[
              {
                name: '안산 태양광 발전소 1호기',
                location: '경기도 안산시',
                capacity: '100kW',
                returnRate: '6.5%',
                progress: 70,
                status: '모집중',
                bgColor: 'bg-blue-50',
                textColor: 'text-blue-600'
              },
              {
                name: '제주 해안 태양광 발전소',
                location: '제주특별자치도',
                capacity: '200kW',
                returnRate: '7.2%',
                progress: 80,
                status: '모집중',
                bgColor: 'bg-green-50',
                textColor: 'text-green-600'
              },
              {
                name: '대구 산업단지 태양광',
                location: '대구광역시',
                capacity: '150kW',
                returnRate: '6.8%',
                progress: 100,
                status: '모집완료',
                bgColor: 'bg-gray-50',
                textColor: 'text-gray-600'
              }
            ].map((project, index) => (
              <div key={index} className={`${project.bgColor} rounded-3xl p-6 hover:shadow-lg transition-shadow`}>
                <div className="mb-4">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${project.bgColor} ${project.textColor} border border-current`}>
                    {project.status}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{project.name}</h3>
                <p className="text-gray-600 mb-4">{project.location}</p>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">발전용량</span>
                    <span className="font-semibold">{project.capacity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">예상수익률</span>
                    <span className="font-semibold">{project.returnRate}</span>
                  </div>
                </div>
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>모집진행률</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${project.progress === 100 ? 'bg-gray-400' : 'bg-blue-500'}`}
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                </div>
                <Button 
                  className={`w-full ${project.progress === 100 ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white`}
                  disabled={project.progress === 100}
                >
                  {project.progress === 100 ? '모집완료' : '투자하기'}
                </Button>
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <Link href="/projects">
              <Button size="lg" className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white">
                모든 프로젝트 보기
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-blue-600">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            지금 시작하세요
          </h2>
          <p className="text-xl text-white/90 mb-12">
            안정적인 수익과 지속가능한 미래를 함께 만들어가는<br />
            <strong className="text-yellow-300">모두의 태양광</strong>에 참여해보세요
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link href="/projects">
              <Button className="text-lg px-10 py-4 bg-white text-blue-600 hover:bg-gray-50 shadow-lg hover:shadow-xl transition-all duration-300">
                투자 시작하기
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" className="text-lg px-10 py-4 border-white text-white hover:bg-white/10 transition-all duration-300">
                무료 회원가입
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 text-white/80 text-sm">
            <p>✓ 최소 투자금액 1,000만원부터 &nbsp;&nbsp; ✓ 연 평균 6-7% 수익률 &nbsp;&nbsp; ✓ 투명한 수익 분배</p>
          </div>
        </div>
      </section>
    </div>
  )
}