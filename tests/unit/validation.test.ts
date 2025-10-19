import { 
  validateEmail, 
  validatePhoneNumber, 
  validatePassword, 
  validateResidentNumber,
  validateInvestmentAmount 
} from '@/utils/validation'

describe('Validation Utils', () => {
  describe('validateEmail', () => {
    it('should validate correct email formats', () => {
      expect(validateEmail('test@example.com')).toBe(true)
      expect(validateEmail('user.name+tag@domain.co.kr')).toBe(true)
      expect(validateEmail('test123@gmail.com')).toBe(true)
    })

    it('should reject invalid email formats', () => {
      expect(validateEmail('invalid-email')).toBe(false)
      expect(validateEmail('test@')).toBe(false)
      expect(validateEmail('@domain.com')).toBe(false)
      expect(validateEmail('')).toBe(false)
    })
  })

  describe('validatePhoneNumber', () => {
    it('should validate Korean phone number formats', () => {
      expect(validatePhoneNumber('010-1234-5678')).toBe(true)
      expect(validatePhoneNumber('01012345678')).toBe(true)
      expect(validatePhoneNumber('010 1234 5678')).toBe(true)
    })

    it('should reject invalid phone number formats', () => {
      expect(validatePhoneNumber('123-456-7890')).toBe(false)
      expect(validatePhoneNumber('010-123-456')).toBe(false)
      expect(validatePhoneNumber('')).toBe(false)
    })
  })

  describe('validatePassword', () => {
    it('should validate strong passwords', () => {
      expect(validatePassword('Password123!')).toBe(true)
      expect(validatePassword('MySecure@Pass1')).toBe(true)
    })

    it('should reject weak passwords', () => {
      expect(validatePassword('password')).toBe(false) // No uppercase, numbers, special chars
      expect(validatePassword('12345678')).toBe(false) // No letters
      expect(validatePassword('Pass1!')).toBe(false) // Too short
      expect(validatePassword('')).toBe(false) // Empty
    })
  })

  describe('validateResidentNumber', () => {
    it('should validate Korean resident registration numbers', () => {
      expect(validateResidentNumber('900101-1234567')).toBe(true)
      expect(validateResidentNumber('850315-2345678')).toBe(true)
    })

    it('should reject invalid resident numbers', () => {
      expect(validateResidentNumber('123456-1234567')).toBe(false) // Invalid date
      expect(validateResidentNumber('900101-123456')).toBe(false) // Wrong length
      expect(validateResidentNumber('')).toBe(false) // Empty
    })
  })

  describe('validateInvestmentAmount', () => {
    const project = {
      minInvestment: 1000000,
      maxInvestment: 10000000,
      availableAmount: 5000000
    }

    it('should validate amounts within range', () => {
      expect(validateInvestmentAmount(2000000, project)).toBe(true)
      expect(validateInvestmentAmount(1000000, project)).toBe(true) // Min amount
      expect(validateInvestmentAmount(5000000, project)).toBe(true) // Available amount
    })

    it('should reject amounts outside range', () => {
      expect(validateInvestmentAmount(500000, project)).toBe(false) // Below min
      expect(validateInvestmentAmount(15000000, project)).toBe(false) // Above max
      expect(validateInvestmentAmount(6000000, project)).toBe(false) // Above available
      expect(validateInvestmentAmount(0, project)).toBe(false) // Zero
    })
  })
})