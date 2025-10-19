'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { UserRegistrationData } from '@/types'

const bankOptions = [
  { value: '', label: '은행을 선택하세요' },
  { value: '004', label: 'KB국민은행' },
  { value: '011', label: 'NH농협은행' },
  { value: '020', label: '우리은행' },
  { value: '088', label: '신한은행' },
  { value: '081', label: 'KEB하나은행' },
  { value: '027', label: '씨티은행' },
  { value: '023', label: 'SC제일은행' }
]

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState(1) // 1: 기본정보, 2: 상세정보, 3: 완료
  
  const [formData, setFormData] = useState({
    // 기본 정보
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    
    // 개인 정보
    name: '',
    residentNumber: '',
    
    // 주소 정보
    zipCode: '',
    address1: '',
    address2: '',
    
    // 계좌 정보
    bankCode: '',
    accountNumber: '',
    accountHolder: '',
    
    // 추천인 정보
    referrerMemberNumber: '',
    
    // 약관 동의
    termsAccepted: false,
    privacyAccepted: false,
    marketingAccepted: false
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.email) {
      errors.email = '이메일을 입력해주세요.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '올바른 이메일 형식이 아닙니다.'
    }

    if (!formData.password) {
      errors.password = '비밀번호를 입력해주세요.'
    } else if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/.test(formData.password)) {
      errors.password = '비밀번호는 8자 이상, 영문과 숫자를 포함해야 합니다.'
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = '비밀번호 확인을 입력해주세요.'
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = '비밀번호가 일치하지 않습니다.'
    }

    if (!formData.phoneNumber) {
      errors.phoneNumber = '휴대폰 번호를 입력해주세요.'
    } else if (!/^010-\d{4}-\d{4}$/.test(formData.phoneNumber)) {
      errors.phoneNumber = '올바른 휴대폰 번호 형식이 아닙니다. (010-XXXX-XXXX)'
    }

    if (!formData.name) {
      errors.name = '이름을 입력해주세요.'
    }

    if (!formData.residentNumber) {
      errors.residentNumber = '주민등록번호를 입력해주세요.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {}

    if (!formData.zipCode) {
      errors.zipCode = '우편번호를 입력해주세요.'
    }

    if (!formData.address1) {
      errors.address1 = '주소를 입력해주세요.'
    }

    if (!formData.bankCode) {
      errors.bankCode = '은행을 선택해주세요.'
    }

    if (!formData.accountNumber) {
      errors.accountNumber = '계좌번호를 입력해주세요.'
    }

    if (!formData.accountHolder) {
      errors.accountHolder = '예금주명을 입력해주세요.'
    }

    if (!formData.termsAccepted) {
      errors.terms = '이용약관에 동의해주세요.'
    }

    if (!formData.privacyAccepted) {
      errors.privacy = '개인정보처리방침에 동의해주세요.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2)
    }
  }

  const handleBack = () => {
    if (step === 2) {
      setStep(1)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateStep2()) return

    try {
      setLoading(true)
      setError(null)

      const registrationData: UserRegistrationData = {
        email: formData.email,
        password: formData.password,
        phoneNumber: formData.phoneNumber,
        name: formData.name,
        residentNumber: formData.residentNumber,
        address: {
          street: formData.address1,
          city: '서울특별시', // Mock data
          zipCode: formData.zipCode,
          detail: formData.address2
        },
        bankAccount: {
          bankCode: formData.bankCode,
          accountNumber: formData.accountNumber,
          accountHolder: formData.accountHolder
        }
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(registrationData)
      })

      const result = await response.json()

      if (result.success) {
        setStep(3)
      } else {
        setError(result.error?.message || '회원가입 중 오류가 발생했습니다.')
      }
    } catch (err) {
      setError('네트워크 오류가 발생했습니다.')
      console.error('Registration error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (step === 3) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full">
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">회원가입 완료!</h2>
              <p className="text-gray-600 mb-6">
                모두의 태양광에 오신 것을 환영합니다.<br />
                로그인하여 투자를 시작해보세요.
              </p>
              <Link href="/auth/login">
                <Button className="w-full">로그인하기</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">회원가입</h1>
          <p className="text-gray-600">모두의 태양광에서 안전한 재생에너지 투자를 시작하세요</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-center">
            <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                1
              </div>
              <span className="ml-2 text-sm font-medium">기본정보</span>
            </div>
            <div className={`w-16 h-1 mx-4 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                2
              </div>
              <span className="ml-2 text-sm font-medium">상세정보</span>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 ? '기본 정보 입력' : '상세 정보 입력'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={step === 1 ? (e) => { e.preventDefault(); handleNext(); } : handleSubmit}>
              {step === 1 && (
                <div className="space-y-4">
                  <Input
                    label="이메일"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    error={formErrors.email}
                    required
                  />
                  
                  <Input
                    label="비밀번호"
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    error={formErrors.password}
                    helperText="8자 이상, 영문과 숫자를 포함해주세요"
                    required
                  />
                  
                  <Input
                    label="비밀번호 확인"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    error={formErrors.confirmPassword}
                    required
                  />
                  
                  <Input
                    label="휴대폰 번호"
                    type="text"
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    placeholder="010-1234-5678"
                    error={formErrors.phoneNumber}
                    required
                  />
                  
                  <Input
                    label="이름"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    error={formErrors.name}
                    required
                  />
                  
                  <Input
                    label="주민등록번호"
                    type="text"
                    value={formData.residentNumber}
                    onChange={(e) => handleInputChange('residentNumber', e.target.value)}
                    placeholder="123456-1234567"
                    error={formErrors.residentNumber}
                    helperText="본인인증을 위해 필요합니다"
                    required
                  />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  {/* 주소 정보 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">주소 정보</h3>
                    <div className="space-y-4">
                      <Input
                        label="우편번호"
                        type="text"
                        value={formData.zipCode}
                        onChange={(e) => handleInputChange('zipCode', e.target.value)}
                        error={formErrors.zipCode}
                        required
                      />
                      <Input
                        label="주소"
                        type="text"
                        value={formData.address1}
                        onChange={(e) => handleInputChange('address1', e.target.value)}
                        error={formErrors.address1}
                        required
                      />
                      <Input
                        label="상세주소"
                        type="text"
                        value={formData.address2}
                        onChange={(e) => handleInputChange('address2', e.target.value)}
                        placeholder="동, 호수 등"
                      />
                    </div>
                  </div>

                  {/* 계좌 정보 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">계좌 정보</h3>
                    <div className="space-y-4">
                      <Select
                        label="은행"
                        options={bankOptions}
                        value={formData.bankCode}
                        onChange={(e) => handleInputChange('bankCode', e.target.value)}
                        error={formErrors.bankCode}
                        required
                      />
                      <Input
                        label="계좌번호"
                        type="text"
                        value={formData.accountNumber}
                        onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                        placeholder="'-' 없이 숫자만 입력"
                        error={formErrors.accountNumber}
                        required
                      />
                      <Input
                        label="예금주명"
                        type="text"
                        value={formData.accountHolder}
                        onChange={(e) => handleInputChange('accountHolder', e.target.value)}
                        error={formErrors.accountHolder}
                        required
                      />
                    </div>
                  </div>

                  {/* 추천인 정보 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">추천인 정보 (선택사항)</h3>
                    <div className="space-y-4">
                      <Input
                        label="추천인 조합원 번호"
                        type="text"
                        value={formData.referrerMemberNumber}
                        onChange={(e) => handleInputChange('referrerMemberNumber', e.target.value)}
                        placeholder="예: M2024001"
                        error={formErrors.referrerMemberNumber}
                      />
                      <div className="text-sm text-gray-600">
                        <p>• 추천인이 있으시면 조합원 번호를 입력해주세요</p>
                        <p>• 추천인과 피추천인 모두에게 혜택이 제공됩니다</p>
                        <p>• 선택사항이므로 입력하지 않아도 회원가입이 가능합니다</p>
                      </div>
                    </div>
                  </div>

                  {/* 약관 동의 */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4">약관 동의</h3>
                    <div className="space-y-3">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="terms"
                          checked={formData.termsAccepted}
                          onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                          className="mr-2"
                        />
                        <label htmlFor="terms" className="text-sm">
                          이용약관에 동의합니다. <span className="text-red-500">*</span>
                        </label>
                      </div>
                      {formErrors.terms && (
                        <p className="text-sm text-red-600">{formErrors.terms}</p>
                      )}

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="privacy"
                          checked={formData.privacyAccepted}
                          onChange={(e) => handleInputChange('privacyAccepted', e.target.checked)}
                          className="mr-2"
                        />
                        <label htmlFor="privacy" className="text-sm">
                          개인정보처리방침에 동의합니다. <span className="text-red-500">*</span>
                        </label>
                      </div>
                      {formErrors.privacy && (
                        <p className="text-sm text-red-600">{formErrors.privacy}</p>
                      )}

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="marketing"
                          checked={formData.marketingAccepted}
                          onChange={(e) => handleInputChange('marketingAccepted', e.target.checked)}
                          className="mr-2"
                        />
                        <label htmlFor="marketing" className="text-sm">
                          마케팅 정보 수신에 동의합니다. (선택)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-8">
                {step === 2 && (
                  <Button type="button" variant="outline" onClick={handleBack} className="flex-1">
                    이전
                  </Button>
                )}
                <Button
                  type="submit"
                  loading={loading}
                  disabled={loading}
                  className="flex-1"
                >
                  {step === 1 ? '다음' : loading ? '가입 중...' : '회원가입 완료'}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                이미 계정이 있으신가요?{' '}
                <Link href="/auth/login" className="text-blue-600 hover:text-blue-500">
                  로그인하기
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}