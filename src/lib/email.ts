// Email Service Implementation
// This is a mock implementation - in production, you would integrate with SendGrid, AWS SES, etc.

export interface EmailConfig {
  apiKey: string
  fromEmail: string
  fromName: string
  replyTo?: string
}

export interface EmailMessage {
  to: string
  subject: string
  html: string
  text?: string
  replyTo?: string
}

export interface EmailResult {
  success: boolean
  messageId?: string
  error?: string
}

class EmailService {
  private config: EmailConfig

  constructor(config: EmailConfig) {
    this.config = config
  }

  async sendEmail(message: EmailMessage): Promise<EmailResult> {
    try {
      // Mock implementation - replace with actual email service
      console.log('📧 Sending email:', {
        to: message.to,
        subject: message.subject,
        from: `${this.config.fromName} <${this.config.fromEmail}>`,
        replyTo: message.replyTo || this.config.replyTo
      })

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Mock success response
      const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      
      console.log('✅ Email sent successfully:', messageId)
      
      return {
        success: true,
        messageId
      }
    } catch (error) {
      console.error('❌ Email sending failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async sendBulkEmails(messages: EmailMessage[]): Promise<EmailResult[]> {
    const results: EmailResult[] = []
    
    for (const message of messages) {
      const result = await this.sendEmail(message)
      results.push(result)
      
      // Add small delay between emails to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    return results
  }

  // Convert HTML to plain text (basic implementation)
  private htmlToText(html: string): string {
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
  }
}

// Email service configuration
const emailConfig: EmailConfig = {
  apiKey: process.env.EMAIL_API_KEY || 'mock-api-key',
  fromEmail: process.env.FROM_EMAIL || 'noreply@solar-coop.kr',
  fromName: process.env.FROM_NAME || '모두의 태양광',
  replyTo: process.env.REPLY_TO_EMAIL || 'support@solar-coop.kr'
}

// Export singleton instance
export const emailService = new EmailService(emailConfig)

// SendGrid integration example (commented out)
/*
import sgMail from '@sendgrid/mail'

class SendGridEmailService {
  constructor(apiKey: string) {
    sgMail.setApiKey(apiKey)
  }

  async sendEmail(message: EmailMessage): Promise<EmailResult> {
    try {
      const msg = {
        to: message.to,
        from: {
          email: this.config.fromEmail,
          name: this.config.fromName
        },
        subject: message.subject,
        html: message.html,
        text: message.text || this.htmlToText(message.html),
        replyTo: message.replyTo || this.config.replyTo
      }

      const [response] = await sgMail.send(msg)
      
      return {
        success: true,
        messageId: response.headers['x-message-id']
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

// AWS SES integration example (commented out)
/*
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'

class SESEmailService {
  private client: SESClient

  constructor(region: string = 'ap-northeast-2') {
    this.client = new SESClient({ region })
  }

  async sendEmail(message: EmailMessage): Promise<EmailResult> {
    try {
      const command = new SendEmailCommand({
        Source: `${this.config.fromName} <${this.config.fromEmail}>`,
        Destination: {
          ToAddresses: [message.to]
        },
        Message: {
          Subject: {
            Data: message.subject,
            Charset: 'UTF-8'
          },
          Body: {
            Html: {
              Data: message.html,
              Charset: 'UTF-8'
            },
            Text: {
              Data: message.text || this.htmlToText(message.html),
              Charset: 'UTF-8'
            }
          }
        },
        ReplyToAddresses: message.replyTo ? [message.replyTo] : undefined
      })

      const response = await this.client.send(command)
      
      return {
        success: true,
        messageId: response.MessageId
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