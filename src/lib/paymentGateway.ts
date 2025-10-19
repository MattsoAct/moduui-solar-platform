import { prisma } from './prisma'
import { AuditLogger } from './auditLogger'

export interface VirtualAccountInfo {
  accountNumber: string
  bankCode: string
  bankName: string
  accountHolder: string
  depositAmount: number
  expiresAt: Date
  transactionId: string
}

export interface PaymentResult {
  success: boolean
  transactionId: string
  message: string
  data?: any
}

export interface DepositNotification {
  transactionId: string
  accountNumber: string
  depositAmount: number
  depositorName: string
  depositedAt: Date
  bankTransactionId: string
}

/**
 * 결제 게이트웨이 모킹 시스템
 * 실제 PG사 (KG이니시스, NHN KCP) API를 시뮬레이션
 */
export class PaymentGateway {
  private static readonly MOCK_BANKS = [
    { code: '004', name: 'KB국민은행' },
    { code: '011', name: 'NH농협은행' },
    { code: '020', name: '우리은행' },
    { code: '088', name: '신한은행' },
    { code: '081', name: 'KEB하나은행' }
  ]

  /**
   * 가상계좌 생성
   */
  static async createVirtualAccount(
    investmentId: string,
    amount: number,
    memberName: string
  ): Promise<VirtualAccountInfo> {
    try {
      // 개발 환경에서는 모킹된 가상계좌 생성
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        return this.createMockVirtualAccount(investmentId, amount, memberName)
      }

      // 프로덕션 환경에서는 실제 PG API 호출
      return await this.createRealVirtualAccount(investmentId, amount, memberName)
    } catch (error) {
      console.error('Virtual account creation failed:', error)
      throw new Error('가상계좌 생성에 실패했습니다')
    }
  }

  /**
   * 모킹된 가상계좌 생성
   */
  private static createMockVirtualAccount(
    investmentId: string,
    amount: number,
    memberName: string
  ): VirtualAccountInfo {
    const randomBank = this.MOCK_BANKS[Math.floor(Math.random() * this.MOCK_BANKS.length)]
    const accountNumber = this.generateMockAccountNumber(randomBank.code)
    const transactionId = `MOCK_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // 7일 후 만료
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    return {
      accountNumber,
      bankCode: randomBank.code,
      bankName: randomBank.name,
      accountHolder: '모두의태양광협동조합',
      depositAmount: amount,
      expiresAt,
      transactionId
    }
  }

  /**
   * 실제 PG API 호출 (프로덕션용)
   */
  private static async createRealVirtualAccount(
    investmentId: string,
    amount: number,
    memberName: string
  ): Promise<VirtualAccountInfo> {
    // 실제 PG사 API 호출 로직
    // KG이니시스 또는 NHN KCP API 연동
    
    const pgApiUrl = process.env.PG_API_URL
    const merchantId = process.env.PG_MERCHANT_ID
    const apiKey = process.env.PG_API_KEY

    if (!pgApiUrl || !merchantId || !apiKey) {
      throw new Error('PG 설정이 올바르지 않습니다')
    }

    // 실제 API 호출 예시 (KG이니시스 기준)
    const response = await fetch(`${pgApiUrl}/virtual-account`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        merchant_id: merchantId,
        order_id: investmentId,
        amount: amount,
        customer_name: memberName,
        expire_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      })
    })

    if (!response.ok) {
      throw new Error('PG API 호출 실패')
    }

    const result = await response.json()
    
    return {
      accountNumber: result.account_number,
      bankCode: result.bank_code,
      bankName: result.bank_name,
      accountHolder: result.account_holder,
      depositAmount: result.amount,
      expiresAt: new Date(result.expire_date),
      transactionId: result.transaction_id
    }
  }

  /**
   * 입금 확인 (모킹)
   */
  static async verifyDeposit(
    accountNumber: string,
    expectedAmount: number
  ): Promise<DepositNotification | null> {
    try {
      // 개발 환경에서는 모킹된 입금 확인
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        return this.mockDepositVerification(accountNumber, expectedAmount)
      }

      // 프로덕션 환경에서는 실제 PG API 호출
      return await this.realDepositVerification(accountNumber, expectedAmount)
    } catch (error) {
      console.error('Deposit verification failed:', error)
      return null
    }
  }

  /**
   * 모킹된 입금 확인
   */
  private static mockDepositVerification(
    accountNumber: string,
    expectedAmount: number
  ): DepositNotification | null {
    // 50% 확률로 입금 완료로 시뮬레이션
    const isDeposited = Math.random() > 0.5

    if (!isDeposited) {
      return null
    }

    return {
      transactionId: `DEPOSIT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      accountNumber,
      depositAmount: expectedAmount,
      depositorName: '홍길동', // 모킹된 입금자명
      depositedAt: new Date(),
      bankTransactionId: `BANK_${Date.now()}`
    }
  }

  /**
   * 실제 입금 확인 (프로덕션용)
   */
  private static async realDepositVerification(
    accountNumber: string,
    expectedAmount: number
  ): Promise<DepositNotification | null> {
    const pgApiUrl = process.env.PG_API_URL
    const apiKey = process.env.PG_API_KEY

    const response = await fetch(`${pgApiUrl}/deposit-check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        account_number: accountNumber,
        expected_amount: expectedAmount
      })
    })

    if (!response.ok) {
      return null
    }

    const result = await response.json()
    
    if (!result.deposited) {
      return null
    }

    return {
      transactionId: result.transaction_id,
      accountNumber: result.account_number,
      depositAmount: result.deposit_amount,
      depositorName: result.depositor_name,
      depositedAt: new Date(result.deposited_at),
      bankTransactionId: result.bank_transaction_id
    }
  }

  /**
   * 결제 상태 조회
   */
  static async getPaymentStatus(transactionId: string): Promise<{
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'EXPIRED'
    amount?: number
    depositedAt?: Date
  }> {
    try {
      // 개발 환경에서는 모킹
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        // 랜덤하게 상태 반환
        const statuses = ['PENDING', 'COMPLETED', 'FAILED', 'EXPIRED'] as const
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]
        
        return {
          status: randomStatus,
          amount: randomStatus === 'COMPLETED' ? 10000000 : undefined,
          depositedAt: randomStatus === 'COMPLETED' ? new Date() : undefined
        }
      }

      // 프로덕션에서는 실제 API 호출
      const pgApiUrl = process.env.PG_API_URL
      const apiKey = process.env.PG_API_KEY

      const response = await fetch(`${pgApiUrl}/payment-status/${transactionId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      })

      if (!response.ok) {
        return { status: 'FAILED' }
      }

      const result = await response.json()
      return {
        status: result.status,
        amount: result.amount,
        depositedAt: result.deposited_at ? new Date(result.deposited_at) : undefined
      }
    } catch (error) {
      console.error('Payment status check failed:', error)
      return { status: 'FAILED' }
    }
  }

  /**
   * 가상계좌 만료 처리
   */
  static async expireVirtualAccount(accountNumber: string): Promise<PaymentResult> {
    try {
      // 개발 환경에서는 로깅만
      if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
        console.log(`[MOCK] Virtual account expired: ${accountNumber}`)
        return {
          success: true,
          transactionId: `EXPIRE_${Date.now()}`,
          message: '가상계좌가 만료되었습니다'
        }
      }

      // 프로덕션에서는 실제 API 호출
      const pgApiUrl = process.env.PG_API_URL
      const apiKey = process.env.PG_API_KEY

      const response = await fetch(`${pgApiUrl}/virtual-account/expire`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          account_number: accountNumber
        })
      })

      const result = await response.json()
      
      return {
        success: response.ok,
        transactionId: result.transaction_id,
        message: result.message
      }
    } catch (error) {
      console.error('Virtual account expiration failed:', error)
      return {
        success: false,
        transactionId: '',
        message: '가상계좌 만료 처리에 실패했습니다'
      }
    }
  }

  /**
   * 모킹용 계좌번호 생성
   */
  private static generateMockAccountNumber(bankCode: string): string {
    const timestamp = Date.now().toString().slice(-8)
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `${bankCode}-${timestamp}-${random}`
  }

  /**
   * 웹훅 서명 검증 (보안)
   */
  static verifyWebhookSignature(
    payload: string,
    signature: string,
    secret: string
  ): boolean {
    try {
      const crypto = require('crypto')
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(payload)
        .digest('hex')
      
      return signature === expectedSignature
    } catch (error) {
      console.error('Webhook signature verification failed:', error)
      return false
    }
  }
}