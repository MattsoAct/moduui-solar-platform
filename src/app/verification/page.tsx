'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AccessibleFormField, AccessibleSelect, FormStatusMessage } from '@/components/ui/AccessibleForm'
import { PageTransition, StaggerContainer, StaggerItem } from '@/components/ui/PageTransition'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAuth } from '@/contexts/AuthContext'

interface VerificationStep {
  step: number
  title: string
  description: string
}

const VERIFICATION_STEPS: VerificationStep[] = [
  {
    step: 1,
    title: '본인정보 입력',
    description: '실명과 주민등록번호를 입력해주세요'
  },
  {
    step: 2,
    title: '휴대폰 인증',
    description: '휴대폰 번호로 인증번호를 받아주세요'
  },
  {
    step: 3,
    title: '인증 완료',
    description: '본인인증이 완료되었습니다'
  }
]

export default function VerificationPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  
  const [currentStep, setCurrentStep] = useState(1)
  const [processing, setProcessing] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  // Step 1: Identity Information
  const [identityData, setIdentityData] = useState({
    name: '',
    residentNumber: '',
    phoneNumber: '',
    carrier: ''
  })
  
  // Step 2: SMS Verification
  const [smsData, setSmsData] = useState({
    verificationId: '',
    code: '',
    expiresAt: null as Date | null,
    timeLeft: 0
  })

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login?redirect=/verification')
      return
    }

    // Check if user is already verified
    if (user?.isVerified) {
      router.push('/dashboard')
      return
    }
  }, [user, loading, router])

  // Timer for SMS verification
  useEffect(() => {
    let interval: NodeJS.Timeout
    
    if (smsData.expiresAt && smsData.timeLeft > 0) {
      interval = setInterval(() => {
        const now = new Date()
        const timeLeft = Math.max(0, Math.floor((smsData.expiresAt!.getTime() - now.getTime()) / 1000))
        setSmsData(prev => ({ ...prev, timeLeft }))
        
        if (timeLeft === 0) {
          setMessage({ type: 'error', text: '인증 시간이 만료되었습니다. 다시 시도해주세요.' })
        }
      }, 1000)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [smsData.expiresAt, smsData.timeLeft])

  const handleIdentitySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setProcessing(true)

    try {
      const response = await fetch('/api/verification/identity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(identityData)
      })

      const data = await response.json()

      if (data.success) {
        setMessage({ type: 'success', text: '본인정보 확인이 완료되었습니다.' })
        setCurrentStep(2)
      } else {
        setMessage({ type: 'error', text: data.error || '본인정보 확인에 실패했습니다.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setProcessing(false)
    }
  }

  const handleSMSRequest = async () => {
    setMessage(null)
    setProcessing(true)

    try {
      const response = await fetch('/api/verification/sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phoneNumber: identityData.phoneNumber,
          purpose: 'REGISTRATION'
        })
      })

      const data = await response.json()

      if (data.success) {
        setSmsData({
          verificationId: data.verificationId,
          code: '',
          expiresAt: new Date(data.expiresAt),
          timeLeft: 300 // 5 minutes
        })
        setMessage({ type: 'success', text: '인증번호가 발송되었습니다.' })
      } else {
        setMessage({ type: 'error', text: data.error || 'SMS 발송에 실패했습니다.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setProcessing(false)
    }
  }

  const handleSMSVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    setProcessing(true)

    try {
      const response = await fetch('/api/verification/sms/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          verificationId: smsData.verificationId,
          code: smsData.code
        })
      })

      const data = await response.json()

      if (data.success) {
        setMessage({ type: 'success', text: '본인인증이 완료되었습니다!' })
        setCurrentStep(3)
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          router.push('/dashboard')
        }, 2000)
      } else {
        setMessage({ type: 'error', text: data.error || '인증번호 확인에 실패했습니다.' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: '네트워크 오류가 발생했습니다.' })
    } finally {
      setProcessing(false)
    }
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Header */}
          <StaggerContainer className="text-center mb-8">
            <StaggerItem>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent mb-4">
                본인인증
              </h1>
              <p className="text-gray-600">
                안전한 투자를 위해 본인인증을 완료해주세요
              </p>
            </StaggerItem>
          </StaggerContainer>

          {/* Progress Steps */}
          <StaggerItem>
            <Card className="mb-8">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  {VERIFICATION_STEPS.map((step, index) => (
                    <div key={step.step} className="flex items-center">
                      <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                        currentStep >= step.step 
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'border-gray-300 text-gray-400'
                      }`}>
                        {currentStep > step.step ? (
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        ) : (
                          step.step
                        )}
                      </div>
                      {index < VERIFICATION_STEPS.length - 1 && (
                        <div className={`w-16 h-0.5 mx-4 ${
                          currentStep > step.step ? 'bg-blue-600' : 'bg-gray-300'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <h3 className="font-semibold text-gray-900">
                    {VERIFICATION_STEPS[currentStep - 1].title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {VERIFICATION_STEPS[currentStep - 1].description}
                  </p>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Status Message */}
          {message && (
            <StaggerItem>
              <div className="mb-6">
                <FormStatusMessage
                  type={message.type}
                  message={message.text}
                  onDismiss={() => setMessage(null)}
                />
              </div>
            </StaggerItem>
          )}

          {/* Step 1: Identity Information */}
          {currentStep === 1 && (
            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>본인정보 입력</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleIdentitySubmit} className="space-y-6">
                    <AccessibleFormField
                      label="이름"
                      type="text"
                      value={identityData.name}
                      onChange={(value) => setIdentityData(prev => ({ ...prev, name: value }))}
                      required
                      placeholder="실명을 입력해주세요"
                      helpText="주민등록증상의 이름과 동일하게 입력해주세요"
                    />

                    <AccessibleFormField
                      label="주민등록번호"
                      type="text"
                      value={identityData.residentNumber}
                      onChange={(value) => setIdentityData(prev => ({ ...prev, residentNumber: value }))}
                      required
                      placeholder="000000-0000000"
                      helpText="주민등록번호는 암호화되어 안전하게 보관됩니다"
                    />

                    <AccessibleFormField
                      label="휴대폰 번호"
                      type="tel"
                      value={identityData.phoneNumber}
                      onChange={(value) => setIdentityData(prev => ({ ...prev, phoneNumber: value }))}
                      required
                      placeholder="010-0000-0000"
                      helpText="SMS 인증을 위한 휴대폰 번호를 입력해주세요"
                    />

                    <AccessibleSelect
                      label="통신사"
                      value={identityData.carrier}
                      onChange={(value) => setIdentityData(prev => ({ ...prev, carrier: value }))}
                      options={[
                        { value: 'SKT', label: 'SKT' },
                        { value: 'KT', label: 'KT' },
                        { value: 'LGU+', label: 'LG U+' },
                        { value: 'MVNO', label: '알뜰폰' }
                      ]}
                      required
                      helpText="본인의 통신사를 선택해주세요"
                    />

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={processing}
                    >
                      {processing ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          확인 중...
                        </>
                      ) : (
                        '다음 단계'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </StaggerItem>
          )}

          {/* Step 2: SMS Verification */}
          {currentStep === 2 && (
            <StaggerItem>
              <Card>
                <CardHeader>
                  <CardTitle>휴대폰 인증</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-800">
                        <strong>{identityData.phoneNumber}</strong>로 인증번호를 발송합니다.
                      </p>
                    </div>

                    {!smsData.verificationId ? (
                      <Button
                        onClick={handleSMSRequest}
                        className="w-full"
                        disabled={processing}
                      >
                        {processing ? (
                          <>
                            <LoadingSpinner size="sm" className="mr-2" />
                            발송 중...
                          </>
                        ) : (
                          '인증번호 발송'
                        )}
                      </Button>
                    ) : (
                      <form onSubmit={handleSMSVerify} className="space-y-4">
                        <div className="flex items-center space-x-4">
                          <div className="flex-1">
                            <AccessibleFormField
                              label="인증번호"
                              type="text"
                              value={smsData.code}
                              onChange={(value) => setSmsData(prev => ({ ...prev, code: value }))}
                              required
                              placeholder="6자리 숫자"
                              helpText="SMS로 받은 6자리 인증번호를 입력해주세요"
                            />
                          </div>
                          {smsData.timeLeft > 0 && (
                            <div className="text-sm text-red-600 font-medium mt-6">
                              {formatTime(smsData.timeLeft)}
                            </div>
                          )}
                        </div>

                        <div className="flex space-x-4">
                          <Button
                            type="submit"
                            className="flex-1"
                            disabled={processing || smsData.timeLeft === 0}
                          >
                            {processing ? (
                              <>
                                <LoadingSpinner size="sm" className="mr-2" />
                                확인 중...
                              </>
                            ) : (
                              '인증 완료'
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleSMSRequest}
                            disabled={processing || smsData.timeLeft > 0}
                          >
                            재발송
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          )}

          {/* Step 3: Completion */}
          {currentStep === 3 && (
            <StaggerItem>
              <Card>
                <CardContent className="pt-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    본인인증이 완료되었습니다!
                  </h3>
                  <p className="text-gray-600 mb-6">
                    이제 모든 투자 서비스를 이용하실 수 있습니다.
                  </p>
                  <Button
                    onClick={() => router.push('/dashboard')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    대시보드로 이동
                  </Button>
                </CardContent>
              </Card>
            </StaggerItem>
          )}
        </div>
      </div>
    </PageTransition>
  )
}