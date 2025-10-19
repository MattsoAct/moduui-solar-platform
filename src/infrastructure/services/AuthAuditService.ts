import { UserId } from '../../domain/value-objects/UserId'
import { AuditService } from '../../application/interfaces/auth-services'

export class AuthAuditService implements AuditService {
  public async logAuthEvent(
    event: 'LOGIN' | 'LOGIN_FAILED' | 'REGISTER' | 'LOGOUT',
    userId?: UserId,
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      // 실제 구현에서는 감사 로그 시스템에 기록
      const logEntry = {
        event,
        userId: userId?.getValue(),
        timestamp: new Date(),
        metadata
      }

      console.log('Auth audit log:', logEntry)
      
      // 실제 감사 로그 저장 로직
      // await this.auditLogger.log(logEntry)
      
    } catch (error) {
      console.error('Failed to log auth event:', error)
      // 감사 로그 실패는 비즈니스 로직을 중단시키지 않음
    }
  }
}