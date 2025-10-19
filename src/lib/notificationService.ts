// Main Notification Service
import { emailService } from './email'
import { smsService } from './sms'
import { 
  NotificationData, 
  NotificationResult, 
  NOTIFICATION_TEMPLATES, 
  renderTemplate,
  NotificationPreferences,
  DEFAULT_NOTIFICATION_PREFERENCES
} from './notifications'

export class NotificationService {
  private preferences: Map<string, NotificationPreferences> = new Map()

  // Send notification using template
  async sendNotification(data: NotificationData): Promise<NotificationResult[]> {
    const template = NOTIFICATION_TEMPLATES[data.templateId]
    if (!template) {
      throw new Error(`Template not found: ${data.templateId}`)
    }

    // Get user preferences
    const userPrefs = await this.getUserPreferences(data.userId)
    
    // Filter channels based on preferences
    const allowedChannels = this.filterChannelsByPreferences(data.channels, data.templateId, userPrefs)
    
    if (allowedChannels.length === 0) {
      console.log(`No allowed channels for user ${data.userId} and template ${data.templateId}`)
      return []
    }

    const results: NotificationResult[] = []

    // Send email if requested and allowed
    if (allowedChannels.includes('email')) {
      try {
        const emailResult = await this.sendEmailNotification(data, template, userPrefs)
        results.push(emailResult)
      } catch (error) {
        results.push({
          success: false,
          error: error instanceof Error ? error.message : 'Email sending failed',
          channel: 'email'
        })
      }
    }

    // Send SMS if requested and allowed
    if (allowedChannels.includes('sms') && data.phone) {
      try {
        const smsResult = await this.sendSMSNotification(data, template, userPrefs)
        results.push(smsResult)
      } catch (error) {
        results.push({
          success: false,
          error: error instanceof Error ? error.message : 'SMS sending failed',
          channel: 'sms'
        })
      }
    }

    return results
  }

  // Send email notification
  private async sendEmailNotification(
    data: NotificationData, 
    template: any, 
    preferences: NotificationPreferences
  ): Promise<NotificationResult> {
    const subject = renderTemplate(template.subject, data.variables)
    const html = renderTemplate(template.emailTemplate, data.variables)

    const result = await emailService.sendEmail({
      to: data.email,
      subject,
      html
    })

    return {
      success: result.success,
      messageId: result.messageId,
      error: result.error,
      channel: 'email'
    }
  }

  // Send SMS notification
  private async sendSMSNotification(
    data: NotificationData, 
    template: any, 
    preferences: NotificationPreferences
  ): Promise<NotificationResult> {
    if (!template.smsTemplate) {
      return {
        success: false,
        error: 'SMS template not available',
        channel: 'sms'
      }
    }

    const message = renderTemplate(template.smsTemplate, data.variables)

    const result = await smsService.sendSMS({
      to: data.phone!,
      message
    })

    return {
      success: result.success,
      messageId: result.messageId,
      error: result.error,
      channel: 'sms'
    }
  }

  // Get user notification preferences
  async getUserPreferences(userId: string): Promise<NotificationPreferences> {
    // In production, this would fetch from database
    if (this.preferences.has(userId)) {
      return this.preferences.get(userId)!
    }

    // Return default preferences
    return {
      userId,
      ...DEFAULT_NOTIFICATION_PREFERENCES
    }
  }

  // Update user notification preferences
  async updateUserPreferences(preferences: NotificationPreferences): Promise<void> {
    // In production, this would save to database
    this.preferences.set(preferences.userId, preferences)
    console.log(`Updated preferences for user ${preferences.userId}:`, preferences)
  }

  // Filter channels based on user preferences
  private filterChannelsByPreferences(
    requestedChannels: ('email' | 'sms')[],
    templateId: string,
    preferences: NotificationPreferences
  ): ('email' | 'sms')[] {
    const allowedChannels: ('email' | 'sms')[] = []

    for (const channel of requestedChannels) {
      // Check if channel is enabled globally
      if (channel === 'email' && !preferences.email) continue
      if (channel === 'sms' && !preferences.sms) continue

      // Check template-specific preferences
      const isAllowed = this.isTemplateAllowed(templateId, preferences)
      if (isAllowed) {
        allowedChannels.push(channel)
      }
    }

    return allowedChannels
  }

  // Check if template is allowed based on preferences
  private isTemplateAllowed(templateId: string, preferences: NotificationPreferences): boolean {
    switch (templateId) {
      case 'welcome':
      case 'identity_verification_required':
        return preferences.system

      case 'investment_confirmation':
      case 'payment_received':
        return preferences.investment

      case 'dividend_payment':
        return preferences.dividend

      default:
        return preferences.system
    }
  }

  // Bulk notification sending
  async sendBulkNotifications(notifications: NotificationData[]): Promise<NotificationResult[][]> {
    const results: NotificationResult[][] = []
    
    for (const notification of notifications) {
      try {
        const result = await this.sendNotification(notification)
        results.push(result)
      } catch (error) {
        results.push([{
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          channel: 'email' // Default channel for error reporting
        }])
      }
      
      // Add delay to avoid overwhelming the services
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    
    return results
  }

  // Schedule notification (basic implementation)
  async scheduleNotification(data: NotificationData): Promise<void> {
    if (!data.scheduledAt) {
      throw new Error('Scheduled time is required')
    }

    const delay = data.scheduledAt.getTime() - Date.now()
    
    if (delay <= 0) {
      // Send immediately if scheduled time is in the past
      await this.sendNotification(data)
      return
    }

    // Schedule for future (in production, use a proper job queue like Bull or Agenda)
    setTimeout(async () => {
      try {
        await this.sendNotification(data)
        console.log(`Scheduled notification sent: ${data.templateId}`)
      } catch (error) {
        console.error(`Failed to send scheduled notification:`, error)
      }
    }, delay)

    console.log(`Notification scheduled for ${data.scheduledAt.toISOString()}`)
  }
}

// Export singleton instance
export const notificationService = new NotificationService()

// Convenience functions for common notifications
export const sendWelcomeNotification = async (
  userId: string,
  email: string,
  name: string,
  phone?: string
) => {
  return notificationService.sendNotification({
    userId,
    email,
    phone,
    templateId: 'welcome',
    variables: {
      name,
      dashboardUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`
    },
    priority: 'normal',
    channels: phone ? ['email', 'sms'] : ['email']
  })
}

export const sendInvestmentConfirmation = async (
  userId: string,
  email: string,
  name: string,
  projectName: string,
  amount: string,
  applicationId: string,
  phone?: string
) => {
  return notificationService.sendNotification({
    userId,
    email,
    phone,
    templateId: 'investment_confirmation',
    variables: {
      name,
      projectName,
      amount,
      applicationDate: new Date().toLocaleDateString('ko-KR'),
      applicationId
    },
    priority: 'high',
    channels: phone ? ['email', 'sms'] : ['email']
  })
}

export const sendPaymentReceived = async (
  userId: string,
  email: string,
  name: string,
  projectName: string,
  amount: string,
  expectedReturn: string,
  phone?: string
) => {
  return notificationService.sendNotification({
    userId,
    email,
    phone,
    templateId: 'payment_received',
    variables: {
      name,
      projectName,
      amount,
      paymentDate: new Date().toLocaleDateString('ko-KR'),
      expectedReturn
    },
    priority: 'high',
    channels: phone ? ['email', 'sms'] : ['email']
  })
}

export const sendDividendPayment = async (
  userId: string,
  email: string,
  name: string,
  month: string,
  dividendAmount: string,
  totalDividend: string,
  phone?: string
) => {
  return notificationService.sendNotification({
    userId,
    email,
    phone,
    templateId: 'dividend_payment',
    variables: {
      name,
      month,
      dividendAmount,
      paymentDate: new Date().toLocaleDateString('ko-KR'),
      totalDividend
    },
    priority: 'high',
    channels: phone ? ['email', 'sms'] : ['email']
  })
}

export const sendIdentityVerificationRequired = async (
  userId: string,
  email: string,
  name: string,
  phone?: string
) => {
  return notificationService.sendNotification({
    userId,
    email,
    phone,
    templateId: 'identity_verification_required',
    variables: {
      name,
      verificationUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/verification`
    },
    priority: 'high',
    channels: phone ? ['email', 'sms'] : ['email']
  })
}