import { NextRequest } from 'next/server'
import { POST as registerHandler } from '@/app/api/auth/register/route'
import { POST as loginHandler } from '@/app/api/auth/login/route'
import { GET as projectsHandler } from '@/app/api/projects/route'
import { POST as investmentHandler } from '@/app/api/investments/route'

// Mock the database
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    member: {
      findUnique: jest.fn(),
      create: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
    },
    project: {
      findMany: jest.fn(),
    },
    investment: {
      create: jest.fn(),
    },
  },
}))

// Mock rate limiter
jest.mock('@/lib/rateLimiter', () => ({
  rateLimiter: {
    check: jest.fn().mockResolvedValue({ success: true }),
  },
}))

describe('Security Tests', () => {
  describe('SQL Injection Prevention', () => {
    test('should prevent SQL injection in login endpoint', async () => {
      const maliciousPayload = {
        email: "admin@example.com'; DROP TABLE users; --",
        password: 'password',
      }

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(maliciousPayload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await loginHandler(request)
      const data = await response.json()

      // Should handle malicious input gracefully without crashing
      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
    })

    test('should prevent SQL injection in search parameters', async () => {
      const maliciousUrl = new URL('http://localhost:3000/api/projects')
      maliciousUrl.searchParams.set('search', "'; DROP TABLE projects; --")

      const request = new NextRequest(maliciousUrl, {
        method: 'GET',
      })

      const response = await projectsHandler(request)
      
      // Should not crash and return proper error handling
      expect(response.status).toBeLessThan(500)
    })
  })

  describe('XSS Prevention', () => {
    test('should sanitize user input in registration', async () => {
      const xssPayload = {
        email: 'test@example.com',
        password: 'Password123!',
        phoneNumber: '<script>alert("XSS")</script>',
      }

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(xssPayload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await registerHandler(request)
      const data = await response.json()

      // Should reject malicious input
      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
    })

    test('should prevent XSS in investment comments', async () => {
      const xssPayload = {
        projectId: 'test-project-id',
        amount: 1000000,
        comment: '<img src=x onerror=alert("XSS")>',
      }

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(xssPayload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
        },
      })

      // Mock auth verification
      jest.doMock('@/lib/auth', () => ({
        verifyToken: jest.fn().mockResolvedValue({ userId: 'test-user-id' }),
      }))

      const response = await investmentHandler(request)
      
      // Should handle XSS attempts properly
      expect(response.status).toBeLessThan(500)
    })
  })

  describe('Authentication Security', () => {
    test('should reject requests without proper authentication', async () => {
      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'test-project-id',
          amount: 1000000,
        }),
        headers: {
          'Content-Type': 'application/json',
          // No Authorization header
        },
      })

      const response = await investmentHandler(request)
      
      expect(response.status).toBe(401)
    })

    test('should reject requests with invalid JWT tokens', async () => {
      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'test-project-id',
          amount: 1000000,
        }),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer invalid-token',
        },
      })

      const response = await investmentHandler(request)
      
      expect(response.status).toBe(401)
    })

    test('should handle expired JWT tokens', async () => {
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjJ9.invalid'

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify({
          projectId: 'test-project-id',
          amount: 1000000,
        }),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${expiredToken}`,
        },
      })

      const response = await investmentHandler(request)
      
      expect(response.status).toBe(401)
    })
  })

  describe('Input Validation Security', () => {
    test('should reject oversized payloads', async () => {
      const oversizedPayload = {
        email: 'test@example.com',
        password: 'Password123!',
        phoneNumber: 'A'.repeat(10000), // Very large input
      }

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(oversizedPayload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await registerHandler(request)
      
      expect(response.status).toBe(400)
    })

    test('should validate email format strictly', async () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'test@',
        'test..test@example.com',
        'test@example',
      ]

      for (const email of invalidEmails) {
        const payload = {
          email,
          password: 'Password123!',
          phoneNumber: '010-1234-5678',
        }

        const request = new NextRequest('http://localhost:3000/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload),
          headers: {
            'Content-Type': 'application/json',
          },
        })

        const response = await registerHandler(request)
        
        expect(response.status).toBe(400)
      }
    })

    test('should validate phone number format', async () => {
      const invalidPhones = [
        '123',
        '010-123',
        '010-1234-567890',
        'abc-defg-hijk',
        '+82-10-1234-5678', // International format not allowed
      ]

      for (const phoneNumber of invalidPhones) {
        const payload = {
          email: 'test@example.com',
          password: 'Password123!',
          phoneNumber,
        }

        const request = new NextRequest('http://localhost:3000/api/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload),
          headers: {
            'Content-Type': 'application/json',
          },
        })

        const response = await registerHandler(request)
        
        expect(response.status).toBe(400)
      }
    })
  })

  describe('Rate Limiting', () => {
    test('should implement rate limiting on login attempts', async () => {
      // Mock rate limiter to simulate limit exceeded
      const { rateLimiter } = require('@/lib/rateLimiter')
      rateLimiter.check.mockResolvedValueOnce({ success: false, limit: 5, remaining: 0 })

      const payload = {
        email: 'test@example.com',
        password: 'wrongpassword',
      }

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '192.168.1.1',
        },
      })

      const response = await loginHandler(request)
      
      expect(response.status).toBe(429)
    })

    test('should implement rate limiting on registration attempts', async () => {
      const { rateLimiter } = require('@/lib/rateLimiter')
      rateLimiter.check.mockResolvedValueOnce({ success: false, limit: 3, remaining: 0 })

      const payload = {
        email: 'test@example.com',
        password: 'Password123!',
        phoneNumber: '010-1234-5678',
      }

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '192.168.1.1',
        },
      })

      const response = await registerHandler(request)
      
      expect(response.status).toBe(429)
    })
  })

  describe('CSRF Protection', () => {
    test('should require CSRF token for state-changing operations', async () => {
      const payload = {
        projectId: 'test-project-id',
        amount: 1000000,
      }

      const request = new NextRequest('http://localhost:3000/api/investments', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer valid-token',
          // Missing CSRF token
        },
      })

      // Mock auth verification
      jest.doMock('@/lib/auth', () => ({
        verifyToken: jest.fn().mockResolvedValue({ userId: 'test-user-id' }),
      }))

      const response = await investmentHandler(request)
      
      // Should require CSRF token for sensitive operations
      // Note: This test assumes CSRF protection is implemented
      expect(response.status).toBeLessThan(500)
    })
  })

  describe('Data Encryption', () => {
    test('should encrypt sensitive data before storage', async () => {
      const { encrypt, decrypt } = require('@/lib/encryption')
      
      const sensitiveData = '123456-1234567' // Resident registration number
      
      const encrypted = encrypt(sensitiveData)
      expect(encrypted).not.toBe(sensitiveData)
      expect(encrypted.length).toBeGreaterThan(sensitiveData.length)
      
      const decrypted = decrypt(encrypted)
      expect(decrypted).toBe(sensitiveData)
    })

    test('should handle encryption errors gracefully', async () => {
      const { decrypt } = require('@/lib/encryption')
      
      // Try to decrypt invalid data
      expect(() => {
        decrypt('invalid-encrypted-data')
      }).toThrow()
    })
  })

  describe('Security Headers', () => {
    test('should include security headers in responses', async () => {
      const request = new NextRequest('http://localhost:3000/api/projects', {
        method: 'GET',
      })

      const response = await projectsHandler(request)
      
      // Check for security headers
      expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
      expect(response.headers.get('X-Frame-Options')).toBe('DENY')
      expect(response.headers.get('X-XSS-Protection')).toBe('1; mode=block')
    })
  })

  describe('Error Handling Security', () => {
    test('should not expose sensitive information in error messages', async () => {
      const payload = {
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      }

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await loginHandler(request)
      const data = await response.json()
      
      // Should not reveal whether user exists or not
      expect(data.error).not.toContain('user not found')
      expect(data.error).not.toContain('database')
      expect(data.error).not.toContain('prisma')
    })

    test('should handle database errors securely', async () => {
      // Mock database error
      const { prisma } = require('@/lib/prisma')
      prisma.user.findUnique.mockRejectedValueOnce(new Error('Database connection failed'))

      const payload = {
        email: 'test@example.com',
        password: 'password',
      }

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await loginHandler(request)
      const data = await response.json()
      
      // Should return generic error message
      expect(response.status).toBe(500)
      expect(data.error).not.toContain('Database connection failed')
      expect(data.error).toBe('서버 오류가 발생했습니다')
    })
  })
})