import { 
  formatCurrency, 
  formatPhoneNumber, 
  formatDate, 
  formatPercentage,
  formatMemberNumber,
  maskResidentNumber 
} from '@/utils/format'

describe('Format Utils', () => {
  describe('formatCurrency', () => {
    it('should format Korean currency correctly', () => {
      expect(formatCurrency(1000000)).toBe('1,000,000원')
      expect(formatCurrency(500000)).toBe('500,000원')
      expect(formatCurrency(0)).toBe('0원')
    })

    it('should handle decimal places', () => {
      expect(formatCurrency(1000000.5)).toBe('1,000,001원') // Rounded up
      expect(formatCurrency(999999.4)).toBe('999,999원') // Rounded down
    })
  })

  describe('formatPhoneNumber', () => {
    it('should format phone numbers with hyphens', () => {
      expect(formatPhoneNumber('01012345678')).toBe('010-1234-5678')
      expect(formatPhoneNumber('010 1234 5678')).toBe('010-1234-5678')
      expect(formatPhoneNumber('010-1234-5678')).toBe('010-1234-5678')
    })

    it('should handle invalid inputs', () => {
      expect(formatPhoneNumber('')).toBe('')
      expect(formatPhoneNumber('123')).toBe('123')
    })
  })

  describe('formatDate', () => {
    it('should format dates in Korean format', () => {
      const date = new Date('2024-03-15T10:30:00Z')
      expect(formatDate(date)).toBe('2024년 3월 15일')
    })

    it('should handle date strings', () => {
      expect(formatDate('2024-03-15')).toBe('2024년 3월 15일')
    })
  })

  describe('formatPercentage', () => {
    it('should format percentages correctly', () => {
      expect(formatPercentage(0.055)).toBe('5.5%')
      expect(formatPercentage(0.1234)).toBe('12.34%')
      expect(formatPercentage(0)).toBe('0%')
    })

    it('should handle different decimal places', () => {
      expect(formatPercentage(0.055, 1)).toBe('5.5%')
      expect(formatPercentage(0.055, 3)).toBe('5.500%')
    })
  })

  describe('formatMemberNumber', () => {
    it('should format member numbers correctly', () => {
      expect(formatMemberNumber(1)).toBe('M000001')
      expect(formatMemberNumber(123)).toBe('M000123')
      expect(formatMemberNumber(999999)).toBe('M999999')
    })
  })

  describe('maskResidentNumber', () => {
    it('should mask resident numbers for privacy', () => {
      expect(maskResidentNumber('900101-1234567')).toBe('900101-1******')
      expect(maskResidentNumber('850315-2345678')).toBe('850315-2******')
    })

    it('should handle invalid inputs', () => {
      expect(maskResidentNumber('')).toBe('')
      expect(maskResidentNumber('invalid')).toBe('invalid')
    })
  })
})