'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AccessibleCheckbox, FormStatusMessage } from '@/components/ui/AccessibleForm'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { NotificationPreferences } from '@/lib/notifications'

interface NotificationSettingsProps {
  userId?: string
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({ userId }) => {
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  // Load preferences on mount
  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/notifications/preferences')
      
      if (response.ok) {
        const data = await response.json()
        setPreferences(data.preferences)
      } else {
        throw new Error('Failed to load preferences')
      }
    } catch (error) {
      console.error('Error loading notification preferences:', error)
      setMessage({ type: 'error', text: '알림 설정을 불러오는데 실패했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const savePreferences = async () => {
    if (!preferences) return

    try {
      setSaving(true)
      setMessage(null)

      const response = await fetch('/api/notifications/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferences)
      })

      if (response.ok) {
        setMessage({ type: 'success', text: '알림 설정이 저장되었습니다.' })
      } else {
        throw new Error('Failed to save preferences')
      }
    } catch (error) {
      console.error('Error saving notification preferences:', error)
      setMessage({ type: 'error', text: '알림 설정 저장에 실패했습니다.' })
    } finally {
      setSaving(false)
    }
  }

  const updatePreference = (key: keyof Omit<NotificationPreferences, 'userId'>, value: boolean) => {
    if (!preferences) return
    
    setPreferences({
      ...preferences,
      [key]: value
    })
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <LoadingSpinner size="lg" />
            <p className="mt-4 text-gray-600">알림 설정을 불러오는 중...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!preferences) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <p className="text-gray-600">알림 설정을 불러올 수 없습니다.</p>
            <Button onClick={loadPreferences} className="mt-4">
              다시 시도
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg mr-3 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4 19h6v-2H4v2zM4 15h8v-2H4v2zM4 11h10V9H4v2zM4 7h12V5H4v2z" />
              </svg>
            </div>
            알림 설정
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {message && (
            <FormStatusMessage
              type={message.type}
              message={message.text}
              onDismiss={() => setMessage(null)}
            />
          )}

          {/* Channel Preferences */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">알림 수신 방법</h3>
            <div className="space-y-4">
              <AccessibleCheckbox
                label="이메일 알림"
                checked={preferences.email}
                onChange={(checked) => updatePreference('email', checked)}
                helpText="이메일로 알림을 받습니다"
              />
              
              <AccessibleCheckbox
                label="SMS 알림"
                checked={preferences.sms}
                onChange={(checked) => updatePreference('sms', checked)}
                helpText="휴대폰 문자로 알림을 받습니다"
              />
            </div>
          </div>

          {/* Content Preferences */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">알림 유형</h3>
            <div className="space-y-4">
              <AccessibleCheckbox
                label="투자 관련 알림"
                checked={preferences.investment}
                onChange={(checked) => updatePreference('investment', checked)}
                helpText="투자 신청, 승인, 입금 확인 등의 알림을 받습니다"
              />
              
              <AccessibleCheckbox
                label="배당금 알림"
                checked={preferences.dividend}
                onChange={(checked) => updatePreference('dividend', checked)}
                helpText="배당금 지급 관련 알림을 받습니다"
              />
              
              <AccessibleCheckbox
                label="시스템 알림"
                checked={preferences.system}
                onChange={(checked) => updatePreference('system', checked)}
                helpText="계정, 보안, 시스템 관련 중요한 알림을 받습니다"
              />
              
              <AccessibleCheckbox
                label="마케팅 알림"
                checked={preferences.marketing}
                onChange={(checked) => updatePreference('marketing', checked)}
                helpText="새로운 프로젝트, 이벤트 등의 마케팅 알림을 받습니다"
              />
            </div>
          </div>

          {/* Important Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-blue-800">알림 설정 안내</h4>
                <div className="mt-2 text-sm text-blue-700">
                  <ul className="list-disc list-inside space-y-1">
                    <li>시스템 알림은 보안과 관련된 중요한 정보를 포함하므로 비활성화를 권장하지 않습니다.</li>
                    <li>투자 및 배당금 알림은 투자 관련 중요한 정보를 놓치지 않도록 활성화를 권장합니다.</li>
                    <li>설정은 언제든지 변경할 수 있습니다.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4">
            <Button
              onClick={savePreferences}
              disabled={saving}
              className="px-6"
            >
              {saving ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  저장 중...
                </>
              ) : (
                '설정 저장'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Test notification component
export const TestNotificationButton: React.FC = () => {
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

  const sendTestNotification = async () => {
    try {
      setSending(true)
      setMessage(null)

      const response = await fetch('/api/notifications/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: 'test-user',
          email: 'test@example.com',
          templateId: 'welcome',
          variables: {
            name: '테스트 사용자',
            dashboardUrl: '/dashboard'
          },
          priority: 'normal',
          channels: ['email']
        })
      })

      if (response.ok) {
        setMessage({ type: 'success', text: '테스트 알림이 전송되었습니다.' })
      } else {
        throw new Error('Failed to send test notification')
      }
    } catch (error) {
      console.error('Error sending test notification:', error)
      setMessage({ type: 'error', text: '테스트 알림 전송에 실패했습니다.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <FormStatusMessage
          type={message.type}
          message={message.text}
          onDismiss={() => setMessage(null)}
        />
      )}
      
      <Button
        onClick={sendTestNotification}
        disabled={sending}
        variant="outline"
        size="sm"
      >
        {sending ? (
          <>
            <LoadingSpinner size="sm" className="mr-2" />
            전송 중...
          </>
        ) : (
          '테스트 알림 보내기'
        )}
      </Button>
    </div>
  )
}