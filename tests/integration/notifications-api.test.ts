import { NextRequest } from 'next/server'
import { POST as sendNotificationHandler } from '@/app/api/notifications/send/route'
import { GET as preferencesHandler, PUT as updatePreferencesHandler } from '@/app/api/notifications/preferences/route'

// Mock dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    notificationPreference: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
    notification: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  },
}))

jest.mock('@/lib/auth', () => ({
  verifyToken: jest.fn(),
}))

jest.mock('@/lib/email', () => ({
  sendEmail: jest.fn(),
}))

jest.mock('@/lib/sms', () => ({
  sendSMS: jest.fn(),
}))

describe('Notifications API Integration Tests', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    phoneNumber: '010-1234-5678',
    member: {
      id: 'member-123',
      name: '홍길동',
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
    
    const { verifyToken } = require('@/lib/auth')
    verifyToken.mockResolvedValue({ userId: mockUser.id })
    
    const { prisma } = require('@/lib/prisma')
    prisma.user.findUnique.mockResolvedValue(mockUser)
  })

  describe('POST /api/notifications/send', () => {
    test('should send email notification successfully', async () => {
      const { sendEmail } = require('@/lib/email')
      sendEmail.mockResolvedValue({ success: true, messageId: 'email-123' })

      const payload = {
        type: 'investment_approved',
        userId: mockUser.id,
        data: {
          projectName: '태양광 프로젝트 A',
          amount: 1000000,
        },
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await sendNotificationHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(sendEmail).toHaveBeenCalledWith({
        to: mockUser.email,
        subject: expect.stringContaining('투자 승인'),
        template: 'investment_approved',
        data: expect.objectContaining({
          userName: mockUser.member.name,
          projectName: '태양광 프로젝트 A',
          amount: '1,000,000원',
        }),
      })
    })

    test('should send SMS notification successfully', async () => {
      const { sendSMS } = require('@/lib/sms')
      sendSMS.mockResolvedValue({ success: true, messageId: 'sms-123' })

      const payload = {
        type: 'dividend_payment',
        userId: mockUser.id,
        channels: ['sms'],
        data: {
          amount: 50000,
          projectName: '태양광 프로젝트 B',
        },
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await sendNotificationHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(sendSMS).toHaveBeenCalledWith({
        to: mockUser.phoneNumber,
        message: expect.stringContaining('배당금'),
      })
    })

    test('should handle notification template not found', async () => {
      const payload = {
        type: 'invalid_template',
        userId: mockUser.id,
        data: {},
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await sendNotificationHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error).toContain('템플릿')
    })

    test('should handle email sending failure', async () => {
      const { sendEmail } = require('@/lib/email')
      sendEmail.mockRejectedValue(new Error('SMTP connection failed'))

      const payload = {
        type: 'investment_approved',
        userId: mockUser.id,
        data: {
          projectName: '태양광 프로젝트 A',
          amount: 1000000,
        },
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await sendNotificationHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error).toContain('알림 전송')
    })
  })

  describe('GET /api/notifications/preferences', () => {
    test('should get user notification preferences', async () => {
      const mockPreferences = {
        id: 'pref-123',
        userId: mockUser.id,
        emailEnabled: true,
        smsEnabled: false,
        pushEnabled: true,
        investmentUpdates: true,
        dividendNotifications: true,
        marketingEmails: false,
      }

      const { prisma } = require('@/lib/prisma')
      prisma.notificationPreference.findUnique.mockResolvedValue(mockPreferences)

      const request = new NextRequest('http://localhost:3000/api/notifications/preferences', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await preferencesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toEqual(mockPreferences)
    })

    test('should return default preferences if none exist', async () => {
      const { prisma } = require('@/lib/prisma')
      prisma.notificationPreference.findUnique.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/notifications/preferences', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await preferencesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.emailEnabled).toBe(true)
      expect(data.smsEnabled).toBe(true)
      expect(data.pushEnabled).toBe(true)
    })
  })

  describe('PUT /api/notifications/preferences', () => {
    test('should update notification preferences', async () => {
      const updatedPreferences = {
        emailEnabled: false,
        smsEnabled: true,
        pushEnabled: false,
        investmentUpdates: true,
        dividendNotifications: false,
        marketingEmails: false,
      }

      const { prisma } = require('@/lib/prisma')
      prisma.notificationPreference.upsert.mockResolvedValue({
        id: 'pref-123',
        userId: mockUser.id,
        ...updatedPreferences,
      })

      const request = new NextRequest('http://localhost:3000/api/notifications/preferences', {
        method: 'PUT',
        body: JSON.stringify(updatedPreferences),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await updatePreferencesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(prisma.notificationPreference.upsert).toHaveBeenCalledWith({
        where: { userId: mockUser.id },
        update: updatedPreferences,
        create: {
          userId: mockUser.id,
          ...updatedPreferences,
        },
      })
    })

    test('should validate preference data', async () => {
      const invalidPreferences = {
        emailEnabled: 'invalid', // Should be boolean
        smsEnabled: true,
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/preferences', {
        method: 'PUT',
        body: JSON.stringify(invalidPreferences),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await updatePreferencesHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
    })
  })

  describe('Notification Templates', () => {
    test('should use correct template for investment approval', async () => {
      const { sendEmail } = require('@/lib/email')
      sendEmail.mockResolvedValue({ success: true })

      const payload = {
        type: 'investment_approved',
        userId: mockUser.id,
        data: {
          projectName: '태양광 프로젝트 A',
          amount: 1000000,
          expectedReturn: 5.5,
        },
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      await sendNotificationHandler(request)

      expect(sendEmail).toHaveBeenCalledWith({
        to: mockUser.email,
        subject: '투자 신청이 승인되었습니다',
        template: 'investment_approved',
        data: {
          userName: mockUser.member.name,
          projectName: '태양광 프로젝트 A',
          amount: '1,000,000원',
          expectedReturn: '5.5%',
        },
      })
    })

    test('should use correct template for dividend payment', async () => {
      const { sendEmail } = require('@/lib/email')
      sendEmail.mockResolvedValue({ success: true })

      const payload = {
        type: 'dividend_payment',
        userId: mockUser.id,
        data: {
          amount: 50000,
          projectName: '태양광 프로젝트 B',
          paymentDate: '2024-03-15',
        },
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      await sendNotificationHandler(request)

      expect(sendEmail).toHaveBeenCalledWith({
        to: mockUser.email,
        subject: '배당금이 지급되었습니다',
        template: 'dividend_payment',
        data: {
          userName: mockUser.member.name,
          amount: '50,000원',
          projectName: '태양광 프로젝트 B',
          paymentDate: '2024년 3월 15일',
        },
      })
    })
  })

  describe('Bulk Notifications', () => {
    test('should send bulk notifications to multiple users', async () => {
      const { sendEmail } = require('@/lib/email')
      sendEmail.mockResolvedValue({ success: true })

      const payload = {
        type: 'system_maintenance',
        userIds: ['user-1', 'user-2', 'user-3'],
        data: {
          maintenanceDate: '2024-03-20',
          duration: '2시간',
        },
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer admin-token',
        },
      })

      const response = await sendNotificationHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.sent).toBe(3)
    })
  })

  describe('Error Handling', () => {
    test('should handle unauthorized access', async () => {
      const { verifyToken } = require('@/lib/auth')
      verifyToken.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify({ type: 'test' }),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid-token',
        },
      })

      const response = await sendNotificationHandler(request)

      expect(response.status).toBe(401)
    })

    test('should handle missing user data', async () => {
      const { prisma } = require('@/lib/prisma')
      prisma.user.findUnique.mockResolvedValue(null)

      const payload = {
        type: 'investment_approved',
        userId: 'nonexistent-user',
        data: {},
      }

      const request = new NextRequest('http://localhost:3000/api/notifications/send', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      const response = await sendNotificationHandler(request)
      const data = await response.json()

      expect(response.status).toBe(404)
      expect(data.success).toBe(false)
    })
  })
})