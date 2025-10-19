'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { useAuth } from '@/contexts/AuthContext'
import { formatDate } from '@/utils/format'

interface ProfileData {
  user: {
    id: string
    email: string
    phoneNumber: string
    isVerified: boolean
    createdAt: string
    member?: {
      id: string
      memberNumber: string
      name: string
      address: any
      bankAccount: any
      memberGrade: string
      joinDate: string
      status: string
    }
  }
}

interface ProfileManagementProps {
  className?: string
}

export function ProfileManagement({ className }: ProfileManagementProps) {
  const [profileData, setProfileData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [updateLoading, setUpdateLoading] = useState(false)
  const { token } = useAuth()

  const [formData, setFormData] = useState({
    email: '',
    phoneNumber: '',
    address: {
      street: '',
      city: '',
      zipCode: ''
    },
    bankAccount: {
      bankName: '',
      accountNumber: '',
      accountHolder: ''
    },
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const fetchProfile = async () => {
    if (!token) return

    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/dashboard/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('프로필 정보를 불러오는데 실패했습니다')
      }

      const data = await response.json()
      setProfileData(data)
      
      // 폼 데이터 초기화
      setFormData({
        email: data.user.email || '',
        phoneNumber: data.user.phoneNumber || '',
        address: data.user.member?.address || { street: '', city: '', zipCode: '' },
        bankAccount: data.user.member?.bankAccount || { bankName: '', accountNumber: '', accountHolder: '' },
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    if (!token) return

    // 비밀번호 확인
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert('새 비밀번호가 일치하지 않습니다')
      return
    }

    try {
      setUpdateLoading(true)

      const updateData: any = {
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        address: formData.address,
        bankAccount: formData.bankAccount
      }

      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword
        updateData.newPassword = formData.newPassword
      }

      const response = await fetch('/api/dashboard/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '프로필 업데이트에 실패했습니다')
      }

      const result = await response.json()
      alert('프로필이 성공적으로 업데이트되었습니다')
      
      // 프로필 데이터 새로고침
      await fetchProfile()
      setIsEditing(false)
      
      // 비밀번호 필드 초기화
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }))
    } catch (err) {
      alert(err instanceof Error ? err.message : '프로필 업데이트 중 오류가 발생했습니다')
    } finally {
      setUpdateLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [token])

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-8">
          <LoadingSpinner />
          <span className="ml-2">프로필 정보를 불러오는 중...</span>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchProfile}>다시 시도</Button>
        </CardContent>
      </Card>
    )
  }

  if (!profileData) return null

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>프로필 관리</CardTitle>
          <Button
            variant={isEditing ? "outline" : "default"}
            onClick={() => setIsEditing(!isEditing)}
            disabled={updateLoading}
          >
            {isEditing ? '취소' : '수정'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 기본 정보 */}
        <div>
          <h3 className="text-lg font-semibold mb-4">기본 정보</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이메일
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {profileData.user.email}
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                전화번호
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              ) : (
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {profileData.user.phoneNumber}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 조합원 정보 */}
        {profileData.user.member && (
          <div>
            <h3 className="text-lg font-semibold mb-4">조합원 정보</h3>
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  조합원 번호
                </label>
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {profileData.user.member.memberNumber}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  이름
                </label>
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {profileData.user.member.name}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  가입일
                </label>
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {formatDate(profileData.user.member.joinDate)}
                </div>
              </div>
            </div>

            {/* 주소 정보 */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                주소
              </label>
              {isEditing ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="우편번호"
                    value={formData.address.zipCode}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      address: { ...prev.address, zipCode: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="시/도"
                    value={formData.address.city}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      address: { ...prev.address, city: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="상세 주소"
                    value={formData.address.street}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      address: { ...prev.address, street: e.target.value }
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ) : (
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {profileData.user.member.address ? 
                    `(${profileData.user.member.address.zipCode}) ${profileData.user.member.address.city} ${profileData.user.member.address.street}` :
                    '주소가 등록되지 않았습니다'
                  }
                </div>
              )}
            </div>

            {/* 계좌 정보 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                계좌 정보
              </label>
              {isEditing ? (
                <div className="grid md:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="은행명"
                    value={formData.bankAccount.bankName}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bankAccount: { ...prev.bankAccount, bankName: e.target.value }
                    }))}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="계좌번호"
                    value={formData.bankAccount.accountNumber}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bankAccount: { ...prev.bankAccount, accountNumber: e.target.value }
                    }))}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="예금주"
                    value={formData.bankAccount.accountHolder}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      bankAccount: { ...prev.bankAccount, accountHolder: e.target.value }
                    }))}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ) : (
                <div className="px-3 py-2 bg-gray-50 rounded-md">
                  {profileData.user.member.bankAccount ? 
                    `${profileData.user.member.bankAccount.bankName} ${profileData.user.member.bankAccount.accountNumber} (${profileData.user.member.bankAccount.accountHolder})` :
                    '계좌 정보가 등록되지 않았습니다'
                  }
                </div>
              )}
            </div>
          </div>
        )}

        {/* 비밀번호 변경 */}
        {isEditing && (
          <div>
            <h3 className="text-lg font-semibold mb-4">비밀번호 변경</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  현재 비밀번호
                </label>
                <input
                  type="password"
                  value={formData.currentPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="비밀번호를 변경하려면 입력하세요"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  새 비밀번호
                </label>
                <input
                  type="password"
                  value={formData.newPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="새 비밀번호 (8자 이상)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  새 비밀번호 확인
                </label>
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="새 비밀번호 다시 입력"
                />
              </div>
            </div>
          </div>
        )}

        {/* 저장 버튼 */}
        {isEditing && (
          <div className="flex justify-end">
            <Button
              onClick={handleUpdate}
              disabled={updateLoading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {updateLoading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  저장 중...
                </>
              ) : (
                '저장'
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}