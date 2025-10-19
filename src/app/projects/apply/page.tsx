'use client'

import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'

export default function ApplyPage() {
  const [investmentAmount, setInvestmentAmount] = useState(10000000) // 1,000만원
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [selectedBank, setSelectedBank] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [referralCode, setReferralCode] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState('')

  // 개인정보 상태
  const [ageGroup, setAgeGroup] = useState<'adult' | 'minor'>('adult')
  const [name, setName] = useState('')
  const [residentNumber, setResidentNumber] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [telecom, setTelecom] = useState('')

  const depositAmount = useMemo(() => investmentAmount + 100000, [investmentAmount]) // 투자금 + 고정 출자금 10만원
  const totalReturn = useMemo(() => Math.round(investmentAmount * 0.07), [investmentAmount]) // 연 7% 수익

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    const numValue = parseInt(value) || 0
    setInvestmentAmount(numValue)
  }

  const addAmount = (amount: number) => {
    setInvestmentAmount(prev => prev + amount)
  }

  const handleVerification = () => {
    // 실제로는 본인인증 API 호출
    setIsVerified(true)
    setIsVerificationModalOpen(false)
  }

  const handleCouponApply = () => {
    if (couponCode) {
      setAppliedCoupon(couponCode)
    }
  }

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!isVerified) {
      alert('본인인증을 완료해주세요.')
      return
    }
    if (!selectedBank || !accountNumber) {
      alert('수익금 수령 계좌를 등록해주세요.')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/projects/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          investmentAmount,
          name,
          residentNumber,
          phoneNumber,
          telecom,
          selectedBank,
          accountNumber,
          referralCode,
          couponCode
        })
      })

      const data = await response.json()

      if (data.success) {
        alert(`투자 신청이 완료되었습니다!\n\n입금 계좌: ${data.data.virtualAccount.bankName}\n계좌번호: ${data.data.virtualAccount.accountNumber}\n입금액: ${data.data.virtualAccount.depositAmount.toLocaleString()}원`)
        // TODO: 신청 완료 페이지로 이동
        // router.push(`/projects/apply/success?investmentId=${data.data.investmentId}`)
      } else {
        alert(`오류: ${data.error}`)
      }
    } catch (error) {
      console.error('신청 오류:', error)
      alert('투자 신청 중 오류가 발생했습니다. 다시 시도해주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <style jsx global>{`
        input, select, button {
          transition: none !important;
        }
        input:focus, select:focus {
          border-color: #3b82f6 !important;
          outline: none !important;
        }
        section {
          will-change: auto !important;
        }
      `}</style>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <h1 className="text-3xl font-bold mb-8">모두의 태양광 조합원 가입하기</h1>

          {/* 상품 정보 */}
          <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
            <h2 className="text-xl font-bold mb-6">상품정보</h2>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-700">예상 수익률(세전)</span>
                <span className="text-2xl font-bold text-red-500">연 7%</span>
              </div>

              <div className="flex justify-between items-center pt-4 border-t">
                <span className="text-gray-700">가입 기간</span>
                <span className="text-xl font-bold">5년</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-700">최소 가입 금액</span>
                <span className="text-xl font-bold">100만원</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-700">최대 가입 금액</span>
                <span className="text-xl font-bold text-blue-600">한도 없음</span>
              </div>
            </div>
          </section>

          {/* 투자금액 입력 */}
          <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
            <h2 className="text-xl font-bold mb-4">투자금액 입력</h2>
            <p className="text-sm text-gray-600 mb-6">최소 100만원 ~ 최대 한도 없음</p>

            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={investmentAmount.toLocaleString()}
                  onChange={handleAmountChange}
                  className="w-full px-4 py-4 text-2xl font-bold border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none text-right pr-12"
                  placeholder="1,000,000"
                />
                <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-600">
                  원
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 mb-8">
              {[
                { label: '+100만', value: 1000000 },
                { label: '+500만', value: 5000000 },
                { label: '+1천만', value: 10000000 },
                { label: '+1억', value: 100000000 }
              ].map((btn) => (
                <button
                  key={btn.label}
                  onClick={() => addAmount(btn.value)}
                  className="py-3 border-2 border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-colors font-medium"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-lg font-semibold">입금할 금액</span>
                <span className="text-2xl font-bold">{depositAmount.toLocaleString()} 원</span>
              </div>
              <div className="space-y-1 text-sm text-gray-600 ml-4">
                <div className="flex justify-between">
                  <span>- 조합원 차입금(투자금액)</span>
                  <span>{investmentAmount.toLocaleString()} 원</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1">
                    - 고정 출자금
                    <button className="text-blue-500">ⓘ</button>
                  </span>
                  <span>100,000 원</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 border-2 border-blue-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-lg font-semibold flex items-center gap-2">
                  <span className="text-blue-600">💙</span>
                  총 예상 수익금 (세전)
                </span>
                <span className="text-2xl font-bold text-blue-600">
                  {totalReturn.toLocaleString()} 원
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                * 연 7% 수익률 기준 예상 수익금입니다.
              </p>
            </div>
          </section>

          {/* 본인인증 */}
          <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
            <h2 className="text-xl font-bold mb-4">
              최초 1회, 상품 가입 전 본인인증 및 개인정보 입력이 필요해요.
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              개인정보는 세금 신고 및 조합 운영에 사용됩니다.
            </p>

            <button
              onClick={() => setIsVerificationModalOpen(true)}
              className={`w-full py-4 rounded-xl font-semibold transition-colors ${
                isVerified
                  ? 'bg-green-50 border-2 border-green-500 text-green-700'
                  : 'bg-gray-100 border-2 border-gray-300 hover:border-blue-500'
              }`}
            >
              {isVerified ? '✓ 본인인증 완료' : '본인인증 및 개인정보 입력하기'}
            </button>
          </section>

          {/* 수익금 수령계좌 */}
          <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
            <h2 className="text-xl font-bold mb-6">수익금 수령계좌</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">은행 선택</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                >
                  <option value="">선택해 주세요</option>
                  <option value="kb">KB국민은행</option>
                  <option value="shinhan">신한은행</option>
                  <option value="woori">우리은행</option>
                  <option value="hana">하나은행</option>
                  <option value="nh">NH농협은행</option>
                  <option value="ibk">IBK기업은행</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="계좌번호를 입력해주세요"
                  className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                />
                <button
                  onClick={() => alert('계좌가 등록되었습니다.')}
                  className="px-6 py-3 bg-gray-100 border-2 border-gray-300 rounded-xl font-semibold hover:border-blue-500 transition-colors"
                >
                  계좌등록
                </button>
              </div>
            </div>
          </section>

          {/* 추천인 코드 또는 쿠폰 */}
          <section className="bg-white rounded-2xl p-6 shadow-sm mb-8">
            <h2 className="text-xl font-bold mb-2">
              추천인 코드 또는 쿠폰이 있으신가요?(선택)
            </h2>

            <div className="space-y-4 mt-6">
              <div>
                <label className="block text-sm font-medium mb-2">추천인 코드</label>
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  placeholder="추천인 코드를 입력해주세요"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">쿠폰</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    placeholder="쿠폰 코드를 입력해주세요"
                  />
                  <button
                    onClick={handleCouponApply}
                    className="px-6 py-3 bg-gray-100 border-2 border-gray-300 rounded-xl font-semibold hover:border-blue-500 transition-colors"
                  >
                    등록하기
                  </button>
                </div>
              </div>

              {appliedCoupon && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 flex items-center justify-between"
                >
                  <span className="font-semibold">쿠폰 적용됨: {appliedCoupon}</span>
                  <span className="text-green-600 font-bold">✓</span>
                </motion.div>
              )}
            </div>
          </section>

          {/* 제출 버튼 */}
          <div className="sticky bottom-0 bg-white border-t shadow-lg p-4 -mx-4">
            <div className="max-w-3xl mx-auto">
              <Button
                size="lg"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-4 rounded-xl disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '신청 중...' : '가입하기'}
              </Button>
            </div>
          </div>
        </div>

        {/* 본인인증 모달 */}
        {isVerificationModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative"
            >
              <button
                onClick={() => setIsVerificationModalOpen(false)}
                className="absolute top-6 right-6 text-2xl text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>

              <h2 className="text-2xl font-bold mb-6">본인인증 및 개인정보 입력</h2>

              <div className="space-y-6">
                {/* 연령 선택 */}
                <div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setAgeGroup('adult')}
                      className={`flex-1 py-3 rounded-xl border-2 font-semibold transition-colors ${
                        ageGroup === 'adult'
                          ? 'border-blue-600 bg-blue-50 text-blue-600'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      만 14세 이상
                    </button>
                    <button
                      onClick={() => setAgeGroup('minor')}
                      className={`flex-1 py-3 rounded-xl border-2 font-semibold transition-colors ${
                        ageGroup === 'minor'
                          ? 'border-blue-600 bg-blue-50 text-blue-600'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      만 14세 미만
                    </button>
                  </div>
                </div>

                {/* 이름 */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    이름<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="전성욱"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* 주민등록번호 */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    주민등록번호<span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={residentNumber}
                      onChange={(e) => setResidentNumber(e.target.value)}
                      placeholder="880206-1183521"
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                    <button className="px-6 py-3 bg-gray-100 border-2 border-gray-300 rounded-xl font-semibold hover:border-blue-500 transition-colors whitespace-nowrap">
                      인증완료
                    </button>
                  </div>
                </div>

                {/* 휴대폰 번호 */}
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    휴대폰 번호<span className="text-red-500">*</span>
                  </label>
                  <select
                    value={telecom}
                    onChange={(e) => setTelecom(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none mb-3"
                  >
                    <option value="">통신사를 선택해주세요</option>
                    <option value="skt">SKT</option>
                    <option value="kt">KT</option>
                    <option value="lgu">LG U+</option>
                    <option value="mvno">알뜰폰</option>
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="010-8409-8826"
                      className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                    <button className="px-6 py-3 bg-gray-100 border-2 border-gray-300 rounded-xl font-semibold hover:border-blue-500 transition-colors whitespace-nowrap">
                      전송
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-sm text-gray-600">휴대전화가 없다면?</span>
                    <button className="text-sm text-blue-600 font-semibold underline">
                      신분증으로 인증하기
                    </button>
                  </div>
                </div>

                {/* 인증 완료 버튼 */}
                <button
                  onClick={handleVerification}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl transition-colors mt-8"
                >
                  인증 완료하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
