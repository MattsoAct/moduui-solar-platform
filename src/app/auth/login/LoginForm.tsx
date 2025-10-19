'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AccessibleFormField, FormStatusMessage } from '@/components/ui/AccessibleForm'
import { useAuth } from '@/contexts/AuthContext'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const redirectTo = searchParams.get('redirect') || '/dashboard'

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (error) setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.email || !formData.password) {
      setError('이메일과 비밀번호를 입력해주세요.')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const result = await login(formData.email, formData.password)

      if (result.success) {
        router.push(redirectTo)
      } else {
        setError(result.error || '로그인에 실패했습니다.')
      }
    } catch (err) {
      setError('네트워크 오류가 발생했습니다.')
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md w-full">
      {/* Header */}
      <div className="text-center mb-8">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 mb-6 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md"
          aria-label="모두의 태양광 홈페이지로 이동"
        >
          <div className="h-8 w-8 rounded-full bg-blue-600" aria-hidden="true" />
          <span className="text-xl font-bold text-gray-900">모두의 태양광</span>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">로그인</h1>
        <p className="text-gray-600">계정에 로그인하여 투자를 시작하세요</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>로그인</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <FormStatusMessage
              type="error"
              message={error}
              onDismiss={() => setError(null)}
            />
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <AccessibleFormField
              label="이메일"
              type="email"
              value={formData.email}
              onChange={(value) => handleInputChange('email', value)}
              placeholder="이메일을 입력하세요"
              required
              autoComplete="email"
              helpText="가입 시 사용한 이메일 주소를 입력해주세요"
            />

            <AccessibleFormField
              label="비밀번호"
              type="password"
              value={formData.password}
              onChange={(value) => handleInputChange('password', value)}
              placeholder="비밀번호를 입력하세요"
              required
              autoComplete="current-password"
            />

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              aria-describedby={loading ? 'login-status' : undefined}
            >
              {loading ? '로그인 중...' : '로그인'}
            </Button>

            {loading && (
              <div id="login-status" className="sr-only" aria-live="polite">
                로그인을 처리하고 있습니다. 잠시만 기다려주세요.
              </div>
            )}
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">또는</span>
              </div>
            </div>

            <div className="mt-6 text-center space-y-2">
              <p className="text-sm text-gray-600">
                계정이 없으신가요?{' '}
                <Link
                  href="/auth/register"
                  className="text-blue-600 hover:text-blue-500 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md"
                >
                  회원가입하기
                </Link>
              </p>
              <p className="text-sm">
                <Link
                  href="/auth/forgot-password"
                  className="text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md"
                >
                  비밀번호를 잊으셨나요?
                </Link>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo Account Info */}
      <Card className="mt-6">
        <CardContent className="pt-6">
          <div className="text-center">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">데모 계정으로 체험하기</h3>
            <p className="text-xs text-gray-600 mb-3">
              아래 계정으로 로그인하여 플랫폼을 체험해보세요
            </p>
            <div className="bg-gray-50 p-3 rounded text-xs">
              <div className="mb-1">
                <strong>이메일:</strong> member1@example.com
              </div>
              <div>
                <strong>비밀번호:</strong> password123
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setFormData({
                  email: 'member1@example.com',
                  password: 'password123'
                })
              }}
            >
              데모 계정 정보 입력
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
