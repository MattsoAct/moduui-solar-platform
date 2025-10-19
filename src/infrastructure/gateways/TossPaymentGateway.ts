import { PaymentGateway, PaymentRequest, PaymentResult, VirtualAccountInfo, PaymentStatus, PaymentMethod } from '../../application/interfaces/gateways';
import { Result, Success, Failure } from '../../shared/types/common';
import { UserId, Money } from '../../domain/value-objects';

/**
 * TossPaymentGateway
 * Implements PaymentGateway interface using Toss Payments API
 */
export class TossPaymentGateway implements PaymentGateway {
  private readonly apiUrl: string;
  private readonly secretKey: string;
  private readonly clientKey: string;
  private readonly webhookSecret: string;

  constructor(config: {
    apiUrl?: string;
    secretKey: string;
    clientKey: string;
    webhookSecret: string;
  }) {
    this.apiUrl = config.apiUrl || 'https://api.tosspayments.com/v1';
    this.secretKey = config.secretKey;
    this.clientKey = config.clientKey;
    this.webhookSecret = config.webhookSecret;
  }

  /**
   * Process a payment transaction
   */
  async processPayment(request: PaymentRequest): Promise<Result<PaymentResult>> {
    try {
      if (request.method === PaymentMethod.VIRTUAL_ACCOUNT) {
        return await this.processVirtualAccountPayment(request);
      }

      // For other payment methods, implement direct payment processing
      const tossRequest = {
        amount: request.amount.value,
        orderId: `ORDER_${request.investmentId.value}_${Date.now()}`,
        orderName: request.description || '태양광 투자',
        customerName: `USER_${request.userId.value}`,
        successUrl: request.callbackUrl || `${process.env.NEXT_PUBLIC_BASE_URL}/payments/success`,
        failUrl: request.callbackUrl || `${process.env.NEXT_PUBLIC_BASE_URL}/payments/fail`,
        method: this.mapPaymentMethodToToss(request.method)
      };

      const response = await this.makeApiRequest('/payments', 'POST', tossRequest);

      if (!response.ok) {
        const errorData = await response.json();
        return new Failure(new Error(`Payment processing failed: ${errorData.message}`));
      }

      const data = await response.json();

      const result: PaymentResult = {
        paymentId: data.paymentKey,
        status: this.mapTossStatusToPaymentStatus(data.status),
        transactionId: data.transactionKey,
        processedAt: new Date(data.requestedAt)
      };

      return new Success(result);
    } catch (error) {
      console.error('Payment processing error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Process virtual account payment
   */
  private async processVirtualAccountPayment(request: PaymentRequest): Promise<Result<PaymentResult>> {
    try {
      const virtualAccountResult = await this.createVirtualAccount(
        request.userId,
        request.amount,
        24 // 24 hours expiry
      );

      if (virtualAccountResult.isFailure()) {
        return virtualAccountResult as Result<PaymentResult>;
      }

      const virtualAccount = virtualAccountResult.value;

      const result: PaymentResult = {
        paymentId: `VA_${Date.now()}_${request.userId.value}`,
        status: PaymentStatus.PENDING,
        virtualAccountNumber: virtualAccount.accountNumber,
        bankCode: virtualAccount.bankCode,
        bankName: virtualAccount.bankName,
        processedAt: new Date()
      };

      return new Success(result);
    } catch (error) {
      console.error('Virtual account payment processing error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Check the status of a payment
   */
  async checkPaymentStatus(paymentId: string): Promise<Result<PaymentStatus>> {
    try {
      // Handle virtual account payments differently
      if (paymentId.startsWith('VA_')) {
        return await this.checkVirtualAccountStatus(paymentId);
      }

      const response = await this.makeApiRequest(`/payments/${paymentId}`, 'GET');

      if (!response.ok) {
        if (response.status === 404) {
          return new Success(PaymentStatus.FAILED);
        }
        const errorData = await response.json();
        return new Failure(new Error(`Status check failed: ${errorData.message}`));
      }

      const data = await response.json();
      const status = this.mapTossStatusToPaymentStatus(data.status);

      return new Success(status);
    } catch (error) {
      console.error('Payment status check error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Check virtual account payment status
   */
  private async checkVirtualAccountStatus(paymentId: string): Promise<Result<PaymentStatus>> {
    try {
      // In development/test environment, simulate random status
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        const statuses = [PaymentStatus.PENDING, PaymentStatus.COMPLETED, PaymentStatus.EXPIRED];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        return new Success(randomStatus);
      }

      // In production, check actual virtual account status
      // This would typically involve checking the database for deposit notifications
      // or calling Toss API to check virtual account status
      
      return new Success(PaymentStatus.PENDING);
    } catch (error) {
      console.error('Virtual account status check error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Cancel a pending payment
   */
  async cancelPayment(paymentId: string): Promise<Result<boolean>> {
    try {
      const response = await this.makeApiRequest(`/payments/${paymentId}/cancel`, 'POST', {
        cancelReason: 'User requested cancellation'
      });

      if (!response.ok) {
        const errorData = await response.json();
        return new Failure(new Error(`Payment cancellation failed: ${errorData.message}`));
      }

      return new Success(true);
    } catch (error) {
      console.error('Payment cancellation error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Create a virtual account for investment deposits
   */
  async createVirtualAccount(userId: UserId, amount: Money, expiryHours: number = 24): Promise<Result<VirtualAccountInfo>> {
    try {
      // In development/test environment, create mock virtual account
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        return this.createMockVirtualAccount(userId, amount, expiryHours);
      }

      // In production, call Toss API to create virtual account
      const expiryDate = new Date();
      expiryDate.setHours(expiryDate.getHours() + expiryHours);

      const tossRequest = {
        amount: amount.value,
        orderId: `VA_${userId.value}_${Date.now()}`,
        orderName: '태양광 투자 입금',
        customerName: `USER_${userId.value}`,
        validHours: expiryHours,
        cashReceipt: {
          type: '소득공제'
        }
      };

      const response = await this.makeApiRequest('/virtual-accounts', 'POST', tossRequest);

      if (!response.ok) {
        const errorData = await response.json();
        return new Failure(new Error(`Virtual account creation failed: ${errorData.message}`));
      }

      const data = await response.json();

      const virtualAccount: VirtualAccountInfo = {
        accountNumber: data.accountNumber,
        bankCode: data.bank,
        bankName: this.getBankName(data.bank),
        holderName: data.customerName,
        expiryDate: new Date(data.dueDate),
        amount: amount
      };

      return new Success(virtualAccount);
    } catch (error) {
      console.error('Virtual account creation error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Create mock virtual account for development/testing
   */
  private createMockVirtualAccount(userId: UserId, amount: Money, expiryHours: number): Result<VirtualAccountInfo> {
    const banks = [
      { code: '004', name: 'KB국민은행' },
      { code: '011', name: 'NH농협은행' },
      { code: '020', name: '우리은행' },
      { code: '088', name: '신한은행' },
      { code: '081', name: 'KEB하나은행' }
    ];

    const randomBank = banks[Math.floor(Math.random() * banks.length)];
    const accountNumber = this.generateMockAccountNumber(randomBank.code);
    
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + expiryHours);

    const virtualAccount: VirtualAccountInfo = {
      accountNumber,
      bankCode: randomBank.code,
      bankName: randomBank.name,
      holderName: '모두의태양광협동조합',
      expiryDate,
      amount
    };

    return new Success(virtualAccount);
  }

  /**
   * Verify payment webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean {
    try {
      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(payload)
        .digest('hex');
      
      return signature === expectedSignature;
    } catch (error) {
      console.error('Webhook signature verification failed:', error);
      return false;
    }
  }

  /**
   * Process payment webhook notification
   */
  async processWebhookNotification(payload: any): Promise<Result<PaymentResult>> {
    try {
      const result: PaymentResult = {
        paymentId: payload.paymentKey,
        status: this.mapTossStatusToPaymentStatus(payload.status),
        transactionId: payload.transactionKey,
        processedAt: new Date(payload.approvedAt || payload.requestedAt)
      };

      if (payload.virtualAccount) {
        result.virtualAccountNumber = payload.virtualAccount.accountNumber;
        result.bankCode = payload.virtualAccount.bank;
        result.bankName = this.getBankName(payload.virtualAccount.bank);
      }

      if (payload.failure) {
        result.errorMessage = payload.failure.message;
      }

      return new Success(result);
    } catch (error) {
      console.error('Webhook notification processing error:', error);
      return new Failure(error as Error);
    }
  }

  /**
   * Make authenticated API request to Toss Payments
   */
  private async makeApiRequest(endpoint: string, method: string, data?: any): Promise<Response> {
    const url = `${this.apiUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Authorization': `Basic ${Buffer.from(`${this.secretKey}:`).toString('base64')}`,
      'Content-Type': 'application/json'
    };

    const options: RequestInit = {
      method,
      headers
    };

    if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      options.body = JSON.stringify(data);
    }

    return fetch(url, options);
  }

  /**
   * Map payment method to Toss payment method
   */
  private mapPaymentMethodToToss(method: PaymentMethod): string {
    const methodMap: Record<PaymentMethod, string> = {
      [PaymentMethod.VIRTUAL_ACCOUNT]: '가상계좌',
      [PaymentMethod.BANK_TRANSFER]: '계좌이체',
      [PaymentMethod.CARD]: '카드'
    };

    return methodMap[method] || '가상계좌';
  }

  /**
   * Map Toss payment status to PaymentStatus enum
   */
  private mapTossStatusToPaymentStatus(tossStatus: string): PaymentStatus {
    const statusMap: Record<string, PaymentStatus> = {
      'READY': PaymentStatus.PENDING,
      'IN_PROGRESS': PaymentStatus.PENDING,
      'WAITING_FOR_DEPOSIT': PaymentStatus.PENDING,
      'DONE': PaymentStatus.COMPLETED,
      'CANCELED': PaymentStatus.CANCELLED,
      'PARTIAL_CANCELED': PaymentStatus.CANCELLED,
      'ABORTED': PaymentStatus.FAILED,
      'EXPIRED': PaymentStatus.EXPIRED
    };

    return statusMap[tossStatus] || PaymentStatus.FAILED;
  }

  /**
   * Get bank name from bank code
   */
  private getBankName(bankCode: string): string {
    const bankNames: Record<string, string> = {
      '004': 'KB국민은행',
      '011': 'NH농협은행',
      '020': '우리은행',
      '088': '신한은행',
      '081': 'KEB하나은행',
      '027': '한국씨티은행',
      '023': 'SC제일은행',
      '039': '경남은행',
      '034': '광주은행',
      '032': '부산은행',
      '045': '새마을금고',
      '048': '신협',
      '071': '우체국',
      '089': '케이뱅크',
      '090': '카카오뱅크',
      '092': '토스뱅크'
    };

    return bankNames[bankCode] || '기타은행';
  }

  /**
   * Generate mock account number for development/testing
   */
  private generateMockAccountNumber(bankCode: string): string {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${bankCode}-${timestamp}-${random}`;
  }

  /**
   * Get payment gateway configuration
   */
  getConfig(): {
    apiUrl: string;
    clientKey: string;
    environment: string;
  } {
    return {
      apiUrl: this.apiUrl,
      clientKey: this.clientKey,
      environment: process.env.NODE_ENV || 'development'
    };
  }

  /**
   * Health check for Toss Payments API
   */
  async healthCheck(): Promise<Result<boolean>> {
    try {
      const response = await this.makeApiRequest('/health', 'GET');
      return new Success(response.ok);
    } catch (error) {
      console.error('Toss Payments health check failed:', error);
      return new Failure(error as Error);
    }
  }
}