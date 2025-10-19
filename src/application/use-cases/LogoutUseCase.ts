import { SessionToken } from '../../domain/value-objects/SessionToken'
import { SessionRepository } from '../interfaces/auth-repositories'
import { AuditService } from '../interfaces/auth-services'

export class LogoutUseCase {
  constructor(
    private readonly sessionRepository: SessionRepository,
    private readonly auditService: AuditService
  ) {}

  public async execute(refreshToken: string, userId?: string): Promise<void> {
    // 1. 세션 토큰 생성
    const sessionToken = SessionToken.create(refreshToken)

    // 2. 세션 삭제
    await this.sessionRepository.deleteByToken(sessionToken)

    // 3. 로그아웃 로깅
    if (userId) {
      await this.auditService.logAuthEvent('LOGOUT', undefined, {
        userId
      })
    }
  }
}