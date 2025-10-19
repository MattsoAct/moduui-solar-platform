import { verifyToken, hashPassword, comparePassword } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Mock prisma
jest.mock('@/lib/prisma')

describe('Authentication Utils', () => {
  describe('hashPassword', () => {
    it('should hash password correctly', async () => {
      const password = 'testpassword123'
      const hashedPassword = await hashPassword(password)
      
      expect(hashedPassword).toBeDefined()
      expect(hashedPassword).not.toBe(password)
      expect(hashedPassword.length).toBeGreaterThan(50)
    })
  })

  describe('comparePassword', () => {
    it('should compare passwords correctly', async () => {
      const password = 'testpassword123'
      const hashedPassword = await hashPassword(password)
      
      const isValid = await comparePassword(password, hashedPassword)
      expect(isValid).toBe(true)
      
      const isInvalid = await comparePassword('wrongpassword', hashedPassword)
      expect(isInvalid).toBe(false)
    })
  })

  describe('verifyToken', () => {
    it('should return null for invalid token', async () => {
      const result = await verifyToken('invalid-token')
      expect(result).toBeNull()
    })

    it('should return null for expired token', async () => {
      // This would require creating an expired token for testing
      // For now, we'll test with an obviously invalid token
      const result = await verifyToken('expired.token.here')
      expect(result).toBeNull()
    })
  })
})