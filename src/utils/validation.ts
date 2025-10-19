// Validation utility functions

import { VALIDATION_RULES } from '@/lib/constants'

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  return VALIDATION_RULES.EMAIL.PATTERN.test(email)
}

/**
 * Validate phone number format (Korean mobile)
 */
export function validatePhoneNumber(phone: string): boolean {
  return VALIDATION_RULES.PHONE.PATTERN.test(phone)
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  const rules = VALIDATION_RULES.PASSWORD

  if (password.length < rules.MIN_LENGTH) {
    errors.push(`비밀번호는 최소 ${rules.MIN_LENGTH}자 이상이어야 합니다.`)
  }

  if (rules.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('대문자를 포함해야 합니다.')
  }

  if (rules.REQUIRE_LOWERCASE && !/[a-z]/.test(password)) {
    errors.push('소문자를 포함해야 합니다.')
  }

  if (rules.REQUIRE_NUMBER && !/\d/.test(password)) {
    errors.push('숫자를 포함해야 합니다.')
  }

  if (rules.REQUIRE_SPECIAL && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('특수문자를 포함해야 합니다.')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Validate Korean resident registration number format
 */
export function validateResidentNumber(residentNumber: string): boolean {
  // Basic format validation (6 digits - 7 digits)
  const pattern = /^\d{6}-\d{7}$/
  if (!pattern.test(residentNumber)) {
    return false
  }

  // Additional validation logic can be added here
  // (checksum validation, birth date validation, etc.)
  return true
}

/**
 * Validate investment amount
 */
export function validateInvestmentAmount(amount: number): {
  isValid: boolean
  error?: string
} {
  if (amount < 10000000) {
    return {
      isValid: false,
      error: '최소 투자금액은 1,000만원입니다.',
    }
  }

  if (amount > 100000000) {
    return {
      isValid: false,
      error: '최대 투자금액은 1억원입니다.',
    }
  }

  return { isValid: true }
}