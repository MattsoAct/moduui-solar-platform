// Identity Verification Service
// This is a mock implementation - in production, you would integrate with Korean verification services like PASS, NICE, etc.

export interface VerificationRequest {
  name: string
  residentNumber: string
  phoneNumber: string
  carrier: 'SKT' | 'KT' | 'LGU+' | 'MVNO'
}

export interface VerificationResult {
  success: boolean
  verificationId?: string
  error?: string
  data?: {
    name: string
    phoneNumber: string
    carrier: string
    verifiedAt: Date
  }
}

export interface SMSVerificationRequest {
  phoneNumber: string
  purpose: 'REGISTRATION' | 'LOGIN' | 'INVESTMENT'
}

export interface SMSVerificationResult {
  success: boolean
  verificationId?: string
  expiresAt?: Date
  error?: string
}

export interface SMSVerificationConfirm {
  verificationId: string
  code: string
}

class VerificationService {
  private verificationCodes: Map<string, {
    code: string
    phoneNumber: string
    purpose: string
    expiresAt: Date
    attempts: number
  }> = new Map()

  // Korean Identity Verification (PASS/NICE API simulation)
  async verifyIdentity(request: VerificationRequest): Promise<VerificationResult> {
    try {
      console.log('🔍 Starting identity verification:', {
        name: request.name,
        phoneNumber: request.phoneNumber,
        carrier: request.carrier
      })

      // Validate resident number format (basic validation)
      if (!this.isValidResidentNumber(request.residentNumber)) {
        return {
          success: false,
          error: '올바르지 않은 주민등록번호 형식입니다.'
        }
      }

      // Validate phone number format
      if (!this.isValidPhoneNumber(request.phoneNumber)) {
        return {
          success: false,
          error: '올바르지 않은 휴대폰 번호 형식입니다.'
        }
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Mock verification logic
      const verificationId = `verify_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      // In production, this would call actual verification API
      // const response = await fetch('https://api.pass.or.kr/verify', { ... })
      
      console.log('✅ Identity verification completed:', verificationId)
      
      return {
        success: true,
        verificationId,
        data: {
          name: request.name,
          phoneNumber: request.phoneNumber,
          carrier: request.carrier,
          verifiedAt: new Date()
        }
      }
    } catch (error) {
      console.error('❌ Identity verification failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // SMS Verification
  async sendSMSVerification(request: SMSVerificationRequest): Promise<SMSVerificationResult> {
    try {
      console.log('📱 Sending SMS verification:', {
        phoneNumber: request.phoneNumber,
        purpose: request.purpose
      })

      // Generate 6-digit verification code
      const code = Math.floor(100000 + Math.random() * 900000).toString()
      const verificationId = `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes

      // Store verification code
      this.verificationCodes.set(verificationId, {
        code,
        phoneNumber: request.phoneNumber,
        purpose: request.purpose,
        expiresAt,
        attempts: 0
      })

      // Simulate SMS sending
      await new Promise(resolve => setTimeout(resolve, 1000))

      console.log(`📲 SMS verification code sent: ${code} (for testing only)`)
      
      return {
        success: true,
        verificationId,
        expiresAt
      }
    } catch (error) {
      console.error('❌ SMS verification failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // Confirm SMS Verification
  async confirmSMSVerification(request: SMSVerificationConfirm): Promise<VerificationResult> {
    try {
      const verification = this.verificationCodes.get(request.verificationId)
      
      if (!verification) {
        return {
          success: false,
          error: '유효하지 않은 인증 요청입니다.'
        }
      }

      // Check expiration
      if (new Date() > verification.expiresAt) {
        this.verificationCodes.delete(request.verificationId)
        return {
          success: false,
          error: '인증 시간이 만료되었습니다.'
        }
      }

      // Check attempts
      if (verification.attempts >= 5) {
        this.verificationCodes.delete(request.verificationId)
        return {
          success: false,
          error: '인증 시도 횟수를 초과했습니다.'
        }
      }

      // Increment attempts
      verification.attempts++

      // Check code
      if (verification.code !== request.code) {
        return {
          success: false,
          error: '인증번호가 일치하지 않습니다.'
        }
      }

      // Success - remove from storage
      this.verificationCodes.delete(request.verificationId)
      
      console.log('✅ SMS verification confirmed:', request.verificationId)
      
      return {
        success: true,
        verificationId: request.verificationId,
        data: {
          name: '', // Would be filled from identity verification
          phoneNumber: verification.phoneNumber,
          carrier: '',
          verifiedAt: new Date()
        }
      }
    } catch (error) {
      console.error('❌ SMS verification confirmation failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // Cleanup expired verification codes
  private cleanupExpiredCodes() {
    const now = new Date()
    for (const [id, verification] of this.verificationCodes.entries()) {
      if (now > verification.expiresAt) {
        this.verificationCodes.delete(id)
      }
    }
  }

  // Validation helpers
  private isValidResidentNumber(residentNumber: string): boolean {
    // Basic Korean resident number validation
    const cleaned = residentNumber.replace(/[^0-9]/g, '')
    if (cleaned.length !== 13) return false
    
    // Basic format check (YYMMDD-GXXXXXX)
    const year = parseInt(cleaned.substr(0, 2))
    const month = parseInt(cleaned.substr(2, 2))
    const day = parseInt(cleaned.substr(4, 2))
    const gender = parseInt(cleaned.substr(6, 1))
    
    if (month < 1 || month > 12) return false
    if (day < 1 || day > 31) return false
    if (gender < 1 || gender > 4) return false
    
    return true
  }

  private isValidPhoneNumber(phoneNumber: string): boolean {
    // Korean phone number validation
    const phoneRegex = /^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/
    return phoneRegex.test(phoneNumber.replace(/[^0-9]/g, ''))
  }

  // Start cleanup interval
  constructor() {
    // Clean up expired codes every minute
    setInterval(() => {
      this.cleanupExpiredCodes()
    }, 60000)
  }
}

// Export singleton instance
export const verificationService = new VerificationService()

// PASS API integration example (commented out)
/*
class PASSVerificationService {
  private apiKey: string
  private baseURL: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
    this.baseURL = 'https://api.pass.or.kr'
  }

  async verifyIdentity(request: VerificationRequest): Promise<VerificationResult> {
    try {
      const response = await fetch(`${this.baseURL}/identity/verify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: request.name,
          resident_number: request.residentNumber,
          phone_number: request.phoneNumber,
          carrier: request.carrier
        })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        return {
          success: true,
          verificationId: data.verification_id,
          data: {
            name: data.verified_name,
            phoneNumber: data.verified_phone,
            carrier: data.carrier,
            verifiedAt: new Date(data.verified_at)
          }
        }
      } else {
        return {
          success: false,
          error: data.message || 'Verification failed'
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  }
}
*/

// NICE API integration example (commented out)
/*
class NICEVerificationService {
  private clientId: string
  private clientSecret: string
  private baseURL: string

  constructor(clientId: string, clientSecret: string) {
    this.clientId = clientId
    this.clientSecret = clientSecret
    this.baseURL = 'https://api.niceid.co.kr'
  }

  async verifyIdentity(request: VerificationRequest): Promise<VerificationResult> {
    try {
      // Get access token
      const tokenResponse = await fetch(`${this.baseURL}/oauth/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret
        })
      })

      const tokenData = await tokenResponse.json()
      const accessToken = tokenData.access_token

      // Verify identity
      const verifyResponse = await fetch(`${this.baseURL}/v1/identity/verify`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: request.name,
          jumin: request.residentNumber,
          phone: request.phoneNumber,
          telecom: request.carrier
        })
      })

      const verifyData = await verifyResponse.json()

      if (verifyResponse.ok && verifyData.result_cd === '0000') {
        return {
          success: true,
          verificationId: verifyData.tx_id,
          data: {
            name: verifyData.name,
            phoneNumber: verifyData.phone,
            carrier: verifyData.telecom,
            verifiedAt: new Date()
          }
        }
      } else {
        return {
          success: false,
          error: verifyData.result_msg || 'Verification failed'
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      }
    }
  }
}
*/