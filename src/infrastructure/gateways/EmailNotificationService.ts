import { 
  NotificationService, 
  NotificationRequest, 
  NotificationResult, 
  NotificationType, 
  NotificationStatus,
  NotificationPriority
} from '../../application/interfaces/gateways';
import { Result, Success, Failure } from '../../shared/types/common';
import { Email } from '../../domain/value-objects';

/**
 * EmailNotificationService
 * Implements NotificationService interface for email notifications
 */
export class EmailNotificationService implements NotificationService {
  private readonly apiKey: string;
  private readonly fromEmail: string;
  private readonly fromName: string;
  private readonly replyTo?: string;
  private readonly provider: 'mock' | 'sendgrid' | 'ses';

  constructor(config: {
    apiKey: string;
    fromEmail: string;
    fromName: string;
    replyTo?: string;
    provider?: 'mock' | 'sendgrid' | 'ses';
  }) {
    this.apiKey = config.apiKey;
    this.fromEmail = config.fromEmail;
    this.fromName = config.fromName;
    this.replyTo = config.replyTo;
    this.provider = config.provider || 'mock';
  }

  /**
   * Send a single notification
   */
  async sendNotification(request: NotificationRequest): Promise<Result<NotificationResult>> {
    try {
      // Validate that this is an email notification
      if (request.type !== NotificationType.EMAIL) {
        return new Failure(new Error('This service only handles email notifications'));
      }

      // Validate recipient is an email
      if (!(request.recipient instanceof Email)) {
        return new Failure(new Error('Recipient must be an Email value object'));
      }

      const emailData = {
        to: request.recipient.value,
        subject: request.subject || 'Notification',
        html: this.formatMessage(request),
        text: this.stripHtml(request.message),
        replyTo: this.replyTo
      };

      let result: NotificationResult;

      switch (this.provider) {
        case 'sendgrid':
          result = await this.sendWithSendGrid(emailData);
          break;
        case 'ses':
          result = await this.sendWithSES(emailData);
          break;
        default:
          result = await this.sendWithMock(emailData);
          break;
      }

      return new Success(result);
    } catch (error) {
      console.error('Email notification sending failed:', error);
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

        // Add small delay between emails to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      return new Success(results);
    } catch (error) {
      console.error('Bulk email notification sending failed:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Get notification delivery status
   */
  async getNotificationStatus(notificationId: string): Promise<Result<NotificationResult>> {
    try {
      // In a real implementation, this would query the email provider's API
      // For now, return a mock status
      const result: NotificationResult = {
        notificationId,
        status: NotificationStatus.SENT,
        sentAt: new Date()
      };

      return new Success(result);
    } catch (error) {
      console.error('Failed to get notification status:', error);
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
      const notificationId = `scheduled_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Schedule for future (in production, use a proper job queue)
      setTimeout(async () => {
        try {
          await this.sendNotification(request);
          console.log(`Scheduled email notification sent: ${notificationId}`);
        } catch (error) {
          console.error(`Failed to send scheduled email notification:`, error);
        }
      }, delay);

      console.log(`Email notification scheduled for ${scheduledAt.toISOString()}`);
      return new Success(notificationId);
    } catch (error) {
      console.error('Failed to schedule email notification:', error);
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
      console.log(`Email notification cancelled: ${notificationId}`);
      return new Success(true);
    } catch (error) {
      console.error('Failed to cancel scheduled email notification:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Send email using mock provider (for development/testing)
   */
  private async sendWithMock(emailData: any): Promise<NotificationResult> {
    console.log('📧 Sending email (MOCK):', {
      to: emailData.to,
      subject: emailData.subject,
      from: `${this.fromName} <${this.fromEmail}>`,
      replyTo: emailData.replyTo
    });

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const notificationId = `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('✅ Email sent successfully (MOCK):', notificationId);
    
    return {
      notificationId,
      status: NotificationStatus.SENT,
      sentAt: new Date()
    };
  }

  /**
   * Send email using SendGrid
   */
  private async sendWithSendGrid(emailData: any): Promise<NotificationResult> {
    // This would integrate with SendGrid API
    // For now, return mock implementation
    const notificationId = `sg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      notificationId,
      status: NotificationStatus.SENT,
      sentAt: new Date()
    };
  }

  /**
   * Send email using AWS SES
   */
  private async sendWithSES(emailData: any): Promise<NotificationResult> {
    // This would integrate with AWS SES API
    // For now, return mock implementation
    const notificationId = `ses_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      notificationId,
      status: NotificationStatus.SENT,
      sentAt: new Date()
    };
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
   * Strip HTML tags from message for plain text version
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Get service configuration
   */
  getConfig(): {
    provider: string;
    fromEmail: string;
    fromName: string;
  } {
    return {
      provider: this.provider,
      fromEmail: this.fromEmail,
      fromName: this.fromName
    };
  }

  /**
   * Send investment approval notification
   */
  async sendInvestmentApprovalNotification(userId: string, investmentId: string, amount: number): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get user email from user repository
      // 2. Use proper email template
      // 3. Handle errors appropriately
      
      console.log(`📧 Investment Approval Notification:`, {
        userId,
        investmentId,
        amount,
        message: 'Investment has been approved'
      });

      // Mock implementation - in production, send actual email
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error('Failed to send investment approval notification:', error);
      throw error;
    }
  }

  /**
   * Send investment cancellation notification
   */
  async sendInvestmentCancellationNotification(userId: string, investmentId: string): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get user email from user repository
      // 2. Use proper email template
      // 3. Handle errors appropriately
      
      console.log(`📧 Investment Cancellation Notification:`, {
        userId,
        investmentId,
        message: 'Investment has been cancelled'
      });

      // Mock implementation - in production, send actual email
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error('Failed to send investment cancellation notification:', error);
      throw error;
    }
  }

  /**
   * Health check for email service
   */
  async healthCheck(): Promise<Result<boolean>> {
    try {
      // In a real implementation, this would test the email provider connection
      return new Success(true);
    } catch (error) {
      console.error('Email service health check failed:', error);
      return new Failure(error as Error);
    }
  }
}