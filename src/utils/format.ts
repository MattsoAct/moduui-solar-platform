// Utility functions for formatting data

/**
 * Format number as Korean currency (KRW)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency: 'KRW',
  }).format(amount)
}

/**
 * Format number with thousand separators
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ko-KR').format(num)
}

/**
 * Format date in Korean format
 */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d)
}

/**
 * Format phone number with dashes
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
  }
  return phone
}

/**
 * Mask sensitive information
 */
export function maskString(str: string, visibleStart = 2, visibleEnd = 2): string {
  if (str.length <= visibleStart + visibleEnd) {
    return str
  }
  const start = str.substring(0, visibleStart)
  const end = str.substring(str.length - visibleEnd)
  const middle = '*'.repeat(str.length - visibleStart - visibleEnd)
  return start + middle + end
}

/**
 * Calculate percentage
 */
export function formatPercentage(value: number, total: number): string {
  if (total === 0) return '0%'
  const percentage = (value / total) * 100
  return `${percentage.toFixed(1)}%`
}