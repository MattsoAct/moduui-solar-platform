'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { InvestmentCalculator } from '@/components/projects/InvestmentCalculator'
import { formatCurrency } from '@/utils/format'
import { ProjectWithStats, ApiResponse, InvestmentApplicationData } from '@/types'
import { useAuth } from '@/contexts/AuthContext'

interface InvestmentCalculation {
  investmentAmount: number
  fixedContribution: number
  memberLoan: number
  totalAmount: number
  monthlyReturn: number
  totalReturn: number
  totalReturnAmount: number
}

const bankOptions = [
  { value: '', label: '은행을 선택하세요' },
  { value: '004', label: 'KB국민은행' },
  { value: '011', label: 'NH농협은행' },
  { value: '020', label: '우리은행' },
  { value: '088', label: '신한은행' },
  { value: '081', label: 'KEB하나은행' },
  { value: '027', label: '씨티은행' },
  { value: '023', label: 'SC제일은행' },
  { value: '039', label: '경남은행' },
  { value: '034', label: '광주은행' },
  { value: '032', label: '부산은행' },
  { value: '045', label: '새마을금고' },
  { value: '048', label: '신협' },
  { value: '071', label: '우체국' }
]

export default function InvestPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [project, setProject] = useState<ProjectWithStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [calculation, setCalculation] = useState<InvestmentCalculation | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    investmentAmount: 10000000,
    bankCode: '',
    accountNumber: '',
    accountHolder: '',
    zipCode: '',
    address1: '',
    address2: '',
    email: '',
    agreementAccepted: false,
    signature: ''
  })

  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    // Check authentication and verification status
    if (!authLoading && !user) {
      router.push('/auth/login?redirect=' + encodeURIComponent(`/projects/${params.id}/invest`))
      return
    }

    if (user && !user.isVerified) {
      router.push('/verification')
      return
    }

    const fetchProject = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/projects/${params.id}`)
        const data: ApiResponse<ProjectWithStats> = await response.json()

        if (data.success && data.data) {
          setProject(data.data)
          
          // Check if project is investable
          if (data.data.status !== 'RECRUITING' || data.data.fundingProgress >= 100) {
            setError('이 프로젝트는 현재 투자를 받지 않습니다.')
          }
        } else {
          setError(data.error?.message || 'Failed to fetch project')
        }
      } catch (err) {
        setError('Network error occurred')
        console.error('Error fetching project:', err)
      } finally {
        setLoading(false)
      }
    }

    if (params.id && user?.isVerified) {
      fetchProject()
    }
  }, [params.id, user, authLoading, router])

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (formData.investmentAmount < 10000000) {
      errors.investmentAmount = '최소 투자 금액은 1,000만원입니다.'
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

    if (!formData.zipCode) {
      errors.zipCode = '우편번호를 입력해주세요.'
    }

    if (!formData.address1) {
      errors.address1 = '주소를 입력해주세요.'
    }

    if (!formData.email) {
      errors.email = '이메일을 입력해주세요.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = '올바른 이메일 형식이 아닙니다.'
    }

    if (!formData.agreementAccepted) {
      errors.agreement = '약관에 동의해주세요.'
    }

    if (!formData.signature) {
      errors.signature = '전자서명을 입력해주세요.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm() || !project) return

    try {
      setSubmitting(true)

      const applicationData: InvestmentApplicationData = {
        projectId: project.id,
        investmentAmount: formData.investmentAmount,
        bankAccount: {
          bankCode: formData.bankCode,
          accountNumber: formData.accountNumber,
          accountHolder: formData.accountHolder
        },
        address: {
          street: formData.address1,
          city: '서울특별시', // Mock data
          zipCode: formData.zipCode,
          detail: formData.address2
        },
        email: formData.email,
        agreementSignature: formData.signature
      }

      const response = await fetch('/api/investments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(applicationData)
      })

      const result = await response.json()

      if (result.success) {
        // Redirect to success page with investment data
        router.push(`/projects/${project.id}/invest/success?investmentId=${result.data.investment.id}`)
      } else {
        setError(result.error?.message || '투자 신청 중 오류가 발생했습니다.')
      }
    } catch (err) {
      setError('네트워크 오류가 발생했습니다.')
      console.error('Error submitting investment:', err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-8"></div>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg p-6">
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="space-y-4">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-10 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-6">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">투자 신청을 할 수 없습니다</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={() => router.back()}>돌아가기</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center space-x-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-gray-900">홈</Link>
            <span>/</span>
            <Link href="/projects" className="hover:text-gray-900">투자 프로젝트</Link>
            <span>/</span>
            <Link href={`/projects/${project.id}`} className="hover:text-gray-900">{project.name}</Link>
            <span>/</span>
            <span className="text-gray-900">투자 신청</span>
          </nav>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">투자 신청</h1>
          <p className="text-gray-600">
            <span className="font-semibold">{project.name}</span>에 투자 신청을 진행합니다.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Investment Amount */}
              <Card>
                <CardHeader>
                  <CardTitle>투자 금액</CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    label="투자 금액"
                    type="text"
                    value={formData.investmentAmount.toLocaleString()}
                    onChange={(e) => {
                      const value = parseInt(e.target.value.replace(/,/g, '')) || 0
                      handleInputChange('investmentAmount', value)
                    }}
                    error={formErrors.investmentAmount}
                    helperText="최소 1,000만원부터 투자 가능합니다."
                    required
                  />
                </CardContent>
              </Card>

              {/* Bank Account Information */}
              <Card>
                <CardHeader>
                  <CardTitle>계좌 정보</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
                </CardContent>
              </Card>

              {/* Address Information */}
              <Card>
                <CardHeader>
                  <CardTitle>주소 정보</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle>연락처 정보</CardTitle>
                </CardHeader>
                <CardContent>
                  <Input
                    label="이메일"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    error={formErrors.email}
                    helperText="투자 관련 안내를 받을 이메일 주소입니다."
                    required
                  />
                </CardContent>
              </Card>

              {/* Agreement and Signature */}
              <Card>
                <CardHeader>
                  <CardTitle>약관 동의 및 전자서명</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg max-h-40 overflow-y-auto text-sm">
                    <h4 className="font-semibold mb-2">투자 약관 (요약)</h4>
                    <ul className="space-y-1 text-gray-700">
                      <li>• 최소 투자 금액은 1,000만원입니다.</li>
                      <li>• 투자 수익률은 예상 수익률이며, 실제 수익률과 다를 수 있습니다.</li>
                      <li>• 투자 원금의 손실 위험이 있습니다.</li>
                      <li>• 투자 기간 중 중도 해지가 제한될 수 있습니다.</li>
                      <li>• 모든 투자는 심사를 거쳐 승인됩니다.</li>
                    </ul>
                  </div>
                  
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="agreement"
                      checked={formData.agreementAccepted}
                      onChange={(e) => handleInputChange('agreementAccepted', e.target.checked)}
                      className="mr-2"
                    />
                    <label htmlFor="agreement" className="text-sm">
                      위 약관을 읽고 동의합니다. <span className="text-red-500">*</span>
                    </label>
                  </div>
                  {formErrors.agreement && (
                    <p className="text-sm text-red-600">{formErrors.agreement}</p>
                  )}

                  <Input
                    label="전자서명"
                    type="text"
                    value={formData.signature}
                    onChange={(e) => handleInputChange('signature', e.target.value)}
                    placeholder="성명을 입력하여 전자서명으로 사용합니다"
                    error={formErrors.signature}
                    helperText="본인의 성명을 입력하면 전자서명으로 처리됩니다."
                    required
                  />
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Investment Calculator */}
              <InvestmentCalculator
                expectedReturnRate={project.expectedReturnRate}
                investmentPeriodMonths={project.investmentPeriodMonths}
                onInvestmentChange={setCalculation}
              />

              {/* Submit Button */}
              <Card>
                <CardContent className="pt-6">
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    loading={submitting}
                    disabled={submitting || !formData.agreementAccepted}
                  >
                    {submitting ? '신청 중...' : '투자 신청하기'}
                  </Button>
                  <div className="text-xs text-gray-500 text-center mt-2">
                    신청 후 1-2 영업일 내 심사 결과를 안내드립니다.
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}