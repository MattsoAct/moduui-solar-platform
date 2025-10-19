import { NextRequest } from 'next/server'
import { POST as registerHandler } from '@/app/api/auth/register/route'
import { POST as loginHandler } from '@/app/api/auth/login/route'
import { GET as meHandler } from '@/app/api/auth/me/route'
import { prisma } from '@/lib/prisma'

// Mock Prisma
jest.mock('@/lib/prisma');
const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Auth API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Password123!',
        phoneNumber: '010-1234-5678'
      }

      // Mock database responses
      mockPrisma.user.findUnique.mockResolvedValue(null) // User doesn't exist
      mockPrisma.$transaction.mockResolvedValue({
        user: { ...global.mockUser, ...userData },
        member: global.mockMember
      })

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await registerHandler(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.success).toBe(true)
      expect(data.user.email).toBe(userData.email)
      expect(mockPrisma.$transaction).toHaveBeenCalled()
    })

    it('should reject registration with existing email', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'Password123!',
        phoneNumber: '010-1234-5678'
      }

      // Mock existing user
      mockPrisma.user.findUnique.mockResolvedValue(global.mockUser)

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await registerHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('EMAIL_ALREADY_EXISTS')
    })

    it('should validate input data', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: '123', // Too short
        phoneNumber: 'invalid-phone'
      }

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(invalidData),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await registerHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
    })
  })

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'Password123!'
      }

      // Mock user with hashed password
      const mockUserWithPassword = {
        ...global.mockUser,
        passwordHash: '$2a$10$hashedpassword' // This would be a real bcrypt hash
      }

      mockPrisma.user.findUnique.mockResolvedValue(mockUserWithPassword)

      // Mock bcrypt compare
      const bcrypt = require('bcryptjs')
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true)

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginData),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await loginHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.token).toBeDefined()
      expect(data.user.email).toBe(loginData.email)
    })

    it('should reject invalid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      }

      mockPrisma.user.findUnique.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginData),
        headers: { 'Content-Type': 'application/json' }
      })

      const response = await loginHandler(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('INVALID_CREDENTIALS')
    })
  })

  describe('GET /api/auth/me', () => {
    it('should return user info with valid token', async () => {
      // Mock JWT verification
      const jwt = require('jsonwebtoken')
      jest.spyOn(jwt, 'verify').mockReturnValue({ userId: 'test-user-id' })

      mockPrisma.user.findUnique.mockResolvedValue({
        ...global.mockUser,
        member: global.mockMember
      })

      const request = new NextRequest('http://localhost:3000/api/auth/me', {
        method: 'GET',
        headers: { 
          'Authorization': 'Bearer valid-jwt-token'
        }
      })

      const response = await meHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.user.id).toBe('test-user-id')
      expect(data.member).toBeDefined()
    })

    it('should reject requests without token', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/me', {
        method: 'GET'
      })

      const response = await meHandler(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.error).toBeDefined()
    })
  })
})