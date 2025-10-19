'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { PageTransition } from '@/components/ui/PageTransition'

export default function Home() {
  return (
    <PageTransition>
      <div className="min-h-screen bg-white">
        {/* Hero Section */}
        <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/photo/photo (1).jpg"
              alt="태양광 패널"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 to-green-900/80" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-center text-white max-w-4xl mx-auto"
            >
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                시민의 힘으로,<br />
                에너지 전환을 시작합니다
              </h1>
              <p className="text-xl md:text-2xl mb-4 leading-relaxed opacity-95">
                기후위기에 맞서기 위한 첫걸음은 '참여'입니다.
              </p>
              <p className="text-lg md:text-xl mb-4 leading-relaxed opacity-90">
                한국사회연대경제는 시민과 함께 3억 원 규모의 펀딩으로<br />
                태양광 발전소를 짓는 프로젝트를 시작합니다.
              </p>
              <p className="text-xl md:text-2xl mb-12 leading-relaxed font-medium">
                지금, 우리가 만드는 햇빛이<br />
                내일의 에너지 정의를 밝힙니다.
              </p>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <Link href="/projects">
                  <Button
                    size="lg"
                    className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold text-xl px-12 py-6 rounded-full shadow-2xl hover:shadow-yellow-500/50 transition-all duration-300 transform hover:scale-105"
                  >
                    🌞 지금 함께하기
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* About Section */}
        <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-5xl mx-auto"
            >
              <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                  🌱 전기를 '소비하는 사람'에서<br />'직접 만드는 사람'으로
                </h2>
                <p className="text-xl text-gray-700 mb-8 leading-relaxed">
                  기후위기에 대응하는 가장 확실한 방법은<br />
                  시민이 스스로 에너지를 생산하는 것입니다.
                </p>
              </div>

              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="relative h-96 md:h-full">
                    <Image
                      src="/images/photo/photo (2).jpg"
                      alt="태양광 발전소"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="p-12">
                    <p className="text-lg text-gray-700 leading-relaxed mb-4">
                      한국사회연대경제와 함께하는 <span className="font-bold text-blue-600">모두의 태양</span>은
                      조합원 모두가 함께 발전소를 세우고 운영하는 참여형 모델입니다.
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed mb-4">
                      누구나 조합원이 되어, 에너지 전환의 주체가 될 수 있습니다.
                    </p>
                    <p className="text-lg text-gray-700 leading-relaxed font-semibold">
                      공동발전소 수익은 조합원과 사회연대경제 성장을 위해 후원됩니다.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Impact Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-5xl mx-auto"
            >
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                  ⚡ 우리의 참여가 만드는 변화
                </h2>
                <p className="text-xl text-gray-700 leading-relaxed">
                  이 프로젝트는 단순한 펀딩이 아닙니다.<br />
                  시민이 함께 만든 발전소는 공동의 자산이 되고,<br />
                  그 수익은 조합원과 지역사회에 돌아갑니다.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8 mb-12">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl shadow-lg border-2 border-blue-200"
                >
                  <div className="text-5xl mb-4 text-center">💰</div>
                  <h3 className="text-2xl font-bold text-blue-900 mb-4 text-center">
                    참여 조합원에게 배당
                  </h3>
                  <p className="text-gray-700 text-center leading-relaxed">
                    발전소에서 생산된 전력 판매 수익이 조합원에게 공정하게 분배됩니다.
                  </p>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-2xl shadow-lg border-2 border-green-200"
                >
                  <div className="text-5xl mb-4 text-center">🌍</div>
                  <h3 className="text-2xl font-bold text-green-900 mb-4 text-center">
                    탄소 감축과<br />에너지 복원력 강화
                  </h3>
                  <p className="text-gray-700 text-center leading-relaxed">
                    재생에너지로 기후위기에 대응하고 지속가능한 미래를 만듭니다.
                  </p>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-2xl shadow-lg border-2 border-purple-200"
                >
                  <div className="text-5xl mb-4 text-center">🤝</div>
                  <h3 className="text-2xl font-bold text-purple-900 mb-4 text-center">
                    사회연대경제의<br />성장과 자립 실현
                  </h3>
                  <p className="text-gray-700 text-center leading-relaxed">
                    지역사회와 함께 성장하는 연대경제 생태계를 구축합니다.
                  </p>
                </motion.div>
              </div>

              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  우리의 전기가, 사회연대경제의 미래를 밝히게 됩니다.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Plan Section */}
        <section className="py-20 bg-gradient-to-br from-blue-900 to-green-900 text-white">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-5xl mx-auto"
            >
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  🏗️ 3억 원이 모이면,<br />바로 건설을 시작합니다
                </h2>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-12 shadow-2xl border border-white/20">
                <div className="grid md:grid-cols-3 gap-12 mb-12">
                  <div>
                    <h3 className="text-xl font-bold mb-4 text-yellow-400">목표금액</h3>
                    <p className="text-5xl font-bold mb-2">3억 원</p>
                    <p className="text-white/80">시민과 함께 만드는 발전소</p>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-4 text-yellow-400">사용처</h3>
                    <ul className="space-y-2 text-white/90">
                      <li>• 부지 확보</li>
                      <li>• 설계 및 인허가</li>
                      <li>• 태양광 발전소 건립</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-4 text-yellow-400">일정</h3>
                    <p className="text-white/90 leading-relaxed">
                      펀딩 완료 즉시<br />
                      부지 탐색 및<br />
                      건립 착수
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/20 pt-8">
                  <p className="text-lg text-center leading-relaxed">
                    한국사회연대경제는 펀딩 이후 모든 과정을 투명하게 공개하고,<br />
                    조합원과 함께 발전소의 주인이 됩니다.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Join/CTA Section */}
        <section className="py-24 bg-gradient-to-br from-yellow-50 to-orange-50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="max-w-4xl mx-auto text-center"
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-8 text-gray-900">
                🤝 지금, 당신의 참여가<br />변화를 만듭니다
              </h2>
              <p className="text-xl text-gray-700 mb-6 leading-relaxed">
                에너지 전환은 거대한 일이 아닙니다.<br />
                당신의 선택 하나가 기후위기 대응의 시작입니다.
              </p>
              <p className="text-2xl text-gray-900 font-semibold mb-12 leading-relaxed">
                지금, 시민과 함께<br />
                지속가능한 에너지의 길을 열어주세요.
              </p>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link href="/projects">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold text-2xl px-16 py-8 rounded-full shadow-2xl hover:shadow-orange-500/50 transition-all duration-300"
                  >
                    🌞 펀딩 참여하기
                  </Button>
                </Link>
              </motion.div>

              <div className="mt-12 p-8 bg-white rounded-2xl shadow-lg">
                <p className="text-lg text-gray-600 mb-4">주관 단체</p>
                <p className="text-3xl font-bold text-blue-600">한국사회연대경제</p>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </PageTransition>
  )
}
