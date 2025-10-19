import { 
  NotificationService, 
  NotificationRequest, 
  NotificationResult, 
  NotificationType, 
  NotificationStatus,
  NotificationPriority
} from '../../application/interfaces/gateways';
import { Result, Success, Failure } from '../../shared/types/common';
import { PhoneNumber } from '../../domain/value-objects';

/**
 * SMSNotificationService
 * Implements NotificationService interface for SMS notifications
 */
export class SMSNotificationService implements NotificationService {
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly senderId: string;
  private readonly provider: 'mock' | 'nhn' | 'kt';

  constructor(config: {
    apiKey: string;
    apiSecret: string;
    senderId: string;
    provider?: 'mock' | 'nhn' | 'kt';
  }) {
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.senderId = config.senderId;
    this.provider = config.provider || 'mock';
  }

  /**
   * Send a single notification
   */
  async sendNotification(request: NotificationRequest): Promise<Result<NotificationResult>> {
    try {
      // Validate that this is an SMS notification
      if (request.type !== NotificationType.SMS) {
        return new Failure(new Error('This service only handles SMS notifications'));
      }

      // Validate recipient is a phone number
      if (!(request.recipient instanceof PhoneNumber)) {
        return new Failure(new Error('Recipient must be a PhoneNumber value object'));
      }

      const smsData = {
        to: request.recipient.value,
        message: this.formatMessage(request),
        type: this.determineMessageType(request.message)
      };

      let result: NotificationResult;

      switch (this.provider) {
        case 'nhn':
          result = await this.sendWithNHN(smsData);
          break;
        case 'kt':
          result = await this.sendWithKT(smsData);
          break;
        default:
          result = await this.sendWithMock(smsData);
          break;
      }

      return new Success(result);
    } catch (error) {
      console.error('SMS notification sending failed:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Send multiple notifications in batch
   */
  async sendBulkNotifications(requests: NotificationRequest[]): Promise<Result<NotificationResult[]>> {
    try {
      const results: NotificationResult[] = [];

      for (const request of requests) {
        const result = await this.sendNotification(request);
        
        if (result.isSuccess()) {
          results.push(result.value);
        } else {
          results.push({
            notificationId: `failed_${Date.now()}`,
            status: NotificationStatus.FAILED,
            errorMessage: result.error.message
          });
        }

        // Add delay between SMS to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      return new Success(results);
    } catch (error) {
      console.error('Bulk SMS notification sending failed:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Get notification delivery status
   */
  async getNotificationStatus(notificationId: string): Promise<Result<NotificationResult>> {
    try {
      // In a real implementation, this would query the SMS provider's API
      // For now, return a mock status
      const result: NotificationResult = {
        notificationId,
        status: NotificationStatus.DELIVERED,
        sentAt: new Date()
      };

      return new Success(result);
    } catch (error) {
      console.error('Failed to get SMS notification status:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Schedule a notification for future delivery
   */
  async scheduleNotification(request: NotificationRequest, scheduledAt: Date): Promise<Result<string>> {
    try {
      const delay = scheduledAt.getTime() - Date.now();
      
      if (delay <= 0) {
        // Send immediately if scheduled time is in the past
        const result = await this.sendNotification(request);
        if (result.isSuccess()) {
          return new Success(result.value.notificationId);
        } else {
          return new Failure(result.error);
        }
      }

      // Generate notification ID
      const notificationId = `sms_scheduled_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Schedule for future (in production, use a proper job queue)
      setTimeout(async () => {
        try {
          await this.sendNotification(request);
          console.log(`Scheduled SMS notification sent: ${notificationId}`);
        } catch (error) {
          console.error(`Failed to send scheduled SMS notification:`, error);
        }
      }, delay);

      console.log(`SMS notification scheduled for ${scheduledAt.toISOString()}`);
      return new Success(notificationId);
    } catch (error) {
      console.error('Failed to schedule SMS notification:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Cancel a scheduled notification
   */
  async cancelScheduledNotification(notificationId: string): Promise<Result<boolean>> {
    try {
      // In a real implementation, this would cancel the scheduled job
      // For now, just return success
      console.log(`SMS notification cancelled: ${notificationId}`);
      return new Success(true);
    } catch (error) {
      console.error('Failed to cancel scheduled SMS notification:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Send SMS using mock provider (for development/testing)
   */
  private async sendWithMock(smsData: any): Promise<NotificationResult> {
    console.log('📱 Sending SMS (MOCK):', {
      to: smsData.to,
      from: this.senderId,
      type: smsData.type,
      length: smsData.message.length,
      message: smsData.message.substring(0, 50) + (smsData.message.length > 50 ? '...' : '')
    });

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const notificationId = `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('✅ SMS sent successfully (MOCK):', notificationId);
    
    return {
      notificationId,
      status: NotificationStatus.SENT,
      sentAt: new Date()
    };
  }

  /**
   * Send SMS using NHN Cloud SMS
   */
  private async sendWithNHN(smsData: any): Promise<NotificationResult> {
    try {
      // This would integrate with NHN Cloud SMS API
      // For now, return mock implementation
      const notificationId = `nhn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      return {
        notificationId,
        status: NotificationStatus.SENT,
        sentAt: new Date()
      };
    } catch (error) {
      throw new Error(`NHN SMS sending failed: ${error}`);
    }
  }

  /**
   * Send SMS using KT SMS
   */
  private async sendWithKT(smsData: any): Promise<NotificationResult> {
    try {
      // This would integrate with KT SMS API
      // For now, return mock implementation
      const notificationId = `kt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      return {
        notificationId,
        status: NotificationStatus.SENT,
        sentAt: new Date()
      };
    } catch (error) {
      throw new Error(`KT SMS sending failed: ${error}`);
    }
  }

  /**
   * Format message with template if provided
   */
  private formatMessage(request: NotificationRequest): string {
    if (request.templateId && request.templateData) {
      return this.renderTemplate(request.message, request.templateData);
    }
    
    return request.message;
  }

  /**
   * Simple template rendering
   */
  private renderTemplate(template: string, data: Record<string, any>): string {
    let rendered = template;
    
    for (const [key, value] of Object.entries(data)) {
      const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      rendered = rendered.replace(placeholder, String(value));
    }
    
    return rendered;
  }

  /**
   * Determine message type based on content length
   */
  private determineMessageType(message: string): 'SMS' | 'LMS' {
    // SMS: 90 bytes (한글 45자, 영문 90자)
    // LMS: 2000 bytes (한글 1000자, 영문 2000자)
    const byteLength = new TextEncoder().encode(message).length;
    return byteLength <= 90 ? 'SMS' : 'LMS';
  }

  /**
   * Validate Korean phone number format
   */
  private isValidPhoneNumber(phone: string): boolean {
    // Korean phone number validation
    const phoneRegex = /^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$/;
    return phoneRegex.test(phone.replace(/[^0-9]/g, ''));
  }

  /**
   * Format phone number for display
   */
  private formatPhoneNumber(phone: string): string {
    // Remove all non-numeric characters
    const cleaned = phone.replace(/[^0-9]/g, '');
    
    // Format as 010-1234-5678
    if (cleaned.length === 11 && cleaned.startsWith('01')) {
      return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
    }
    
    return phone;
  }

  /**
   * Get service configuration
   */
  getConfig(): {
    provider: string;
    senderId: string;
  } {
    return {
      provider: this.provider,
      senderId: this.senderId
    };
  }

  /**
   * Health check for SMS service
   */
  async healthCheck(): Promise<Result<boolean>> {
    try {
      // In a real implementation, this would test the SMS provider connection
      return new Success(true);
    } catch (error) {
      console.error('SMS service health check failed:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Get SMS delivery report
   */
  async getDeliveryReport(notificationId: string): Promise<Result<{
    messageId: string;
    status: 'SENT' | 'DELIVERED' | 'FAILED';
    deliveredAt?: Date;
    failureReason?: string;
  }>> {
    try {
      // In a real implementation, this would query the SMS provider's delivery report API
      const report = {
        messageId: notificationId,
        status: 'DELIVERED' as const,
        deliveredAt: new Date()
      };

      return new Success(report);
    } catch (error) {
      console.error('Failed to get SMS delivery report:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Check SMS sending quota/limits
   */
  async checkQuota(): Promise<Result<{
    dailyLimit: number;
    dailyUsed: number;
    monthlyLimit: number;
    monthlyUsed: number;
  }>> {
    try {
      // In a real implementation, this would check the SMS provider's quota
      const quota = {
        dailyLimit: 1000,
        dailyUsed: 0,
        monthlyLimit: 30000,
        monthlyUsed: 0
      };

      return new Success(quota);
    } catch (error) {
      console.error('Failed to check SMS quota:', error);
      return new Failure(error as Error);
    }
  }
}