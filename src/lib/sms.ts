// SMS Service Implementation
// This is a mock implementation - in production, you would integrate with Korean SMS providers like NHN, KT, etc.

export interface SMSConfig {
  apiKey: string
  apiSecret: string
  senderId: string // 발신번호
}

export interface SMSMessage {
  to: string // 수신번호
  message: string
  type?: 'SMS' | 'LMS' | 'MMS'
}

export interface SMSResult {
  success: boolean
  messageId?: string
  error?: string
}

class SMSService {
  private config: SMSConfig

  constructor(config: SMSConfig) {
    this.config = config
  }

  async sendSMS(message: SMSMessage): Promise<SMSResult> {
    try {
      // Validate phone number format
      if (!this.isValidPhoneNumber(message.to)) {
        return {
          success: false,
          error: '올바르지 않은 전화번호 형식입니다.'
        }
      }

      // Determine message type based on length
      const messageType = this.determineMessageType(message.message)
      
      console.log('📱 Sending SMS:', {
        to: message.to,
        from: this.config.senderId,
        type: messageType,
        length: message.message.length,
        message: message.message.substring(0, 50) + (message.message.length > 50 ? '...' : '')
      })

      // Mock API call - replace with actual SMS service
      await new Promise(resolve => setTimeout(resolve, 500))

      // Mock success response
      const messageId = `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      console.log('✅ SMS sent successfully:', messageId)
      
      return {
        success: true,
        messageId
      }
    } catch (error) {
      console.error('❌ SMS sending failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async sendBulkSMS(messages: SMSMessage[]): Promise<SMSResult[]> {
    const results: SMSResult[] = []
    
    for (const message of messages) {
      const result = await this.sendSMS(message)
      results.push(result)
      
      // Add small delay between messages to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200))
    }
    
    return results
  }

  private isValidPhoneNumber(phone: string): boolean {
    // Korean phone number validation
    const phoneRegex = /^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/
    return phoneRegex.test(phone.replace(/[^0-9]/g, ''))
  }

  private determineMessageType(message: string): 'SMS' | 'LMS' {
    // SMS: 90 bytes (한글 45자, 영문 90자)
    // LMS: 2000 bytes (한글 1000자, 영문 2000자)
    const byteLength = new TextEncoder().encode(message).length
    return byteLength <= 90 ? 'SMS' : 'LMS'
  }

  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/[^0-9]/g, '')
    
    // Format as 010-1234-5678
    if (cleaned.length === 11 && cleaned.startsWith('01')) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
    }
    
    return phone
  }
}

// SMS service configuration
const smsConfig: SMSConfig = {
  apiKey: process.env.SMS_API_KEY || 'mock-api-key',
  apiSecret: process.env.SMS_API_SECRET || 'mock-api-secret',
  senderId: process.env.SMS_SENDER_ID || '1588-1234' // 등록된 발신번호
}

// Export singleton instance
export const smsService = new SMSService(smsConfig)

// NHN Cloud SMS integration example (commented out)
/*
import axios from 'axios'

class NHNSMSService {
  private baseURL: string
  private appKey: string
  private secretKey: string
  private senderId: string

  constructor(appKey: string, secretKey: string, senderId: string) {
    this.baseURL = 'https://api-sms.cloud.toast.com'
    this.appKey = appKey
    this.secretKey = secretKey
    this.senderId = senderId
  }

  async sendSMS(message: SMSMessage): Promise<SMSResult> {
    try {
      const response = await axios.post(
        `${this.baseURL}/sms/v3.0/appKeys/${this.appKey}/sender/sms`,
        {
          body: message.message,
          sendNo: this.senderId,
          recipientList: [
            {
              recipientNo: message.to,
              templateParameter: {}
            }
          ]
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Secret-Key': this.secretKey
          }
        }
      )

      if (response.data.header.isSuccessful) {
        return {
          success: true,
          messageId: response.data.body.data.requestId
        }
      } else {
        return {
          success: false,
          error: response.data.header.resultMessage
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

// KT SMS integration example (commented out)
/*
class KTSMSService {
  private apiKey: string
  private userId: string
  private senderId: string

  constructor(apiKey: string, userId: string, senderId: string) {
    this.apiKey = apiKey
    this.userId = userId
    this.senderId = senderId
  }

  async sendSMS(message: SMSMessage): Promise<SMSResult> {
    try {
      const response = await axios.post(
        'https://api.kt.com/sms/send',
        {
          user_id: this.userId,
          sender: this.senderId,
          receiver: message.to,
          msg: message.message,
          msg_type: this.determineMessageType(message.message)
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (response.data.result_code === '1') {
        return {
          success: true,
          messageId: response.data.msg_id
        }
      } else {
        return {
          success: false,
          error: response.data.result_message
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