import { Email } from '../../domain/value-objects/Email'
import { Password } from '../../domain/value-objects/Password'
import { SessionToken } from '../../domain/value-objects/SessionToken'
import { AuthUserRepository, SessionRepository, MemberRepository } from '../interfaces/auth-repositories'
import { PasswordService, TokenService, AuditService } from '../interfaces/auth-services'
import { LoginRequest, LoginResponse } from '../dto/auth.dto'

export class LoginUseCase {
  constructor(
    private readonly authUserRepository: AuthUserRepository,
    private readonly sessionRepository: SessionRepository,
    private readonly memberRepository: MemberRepository,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly auditService: AuditService
  ) {}

  public async execute(request: LoginRequest): Promise<LoginResponse> {
    // 1. 입력 검증
    const email = Email.create(request.email)
    const password = Password.create(request.password)

    // 2. 사용자 조회
    const user = await this.authUserRepository.findByEmail(email)
    if (!user) {
      await this.auditService.logAuthEvent('LOGIN_FAILED', undefined, {
        email: request.email,
        reason: 'User not found'
      })
      throw new Error('Invalid email or password')
    }

    // 3. 비밀번호 검증
    const isValidPassword = await this.passwordService.verify(password, user.getPasswordHash())
    if (!isValidPassword) {
      await this.auditService.logAuthEvent('LOGIN_FAILED', user.getId(), {
        email: request.email,
        reason: 'Invalid password'
      })
      throw new Error('Invalid email or password')
    }

    // 4. 계정 상태 확인
    if (!user.canLogin()) {
      await this.auditService.logAuthEvent('LOGIN_FAILED', user.getId(), {
        email: request.email,
        reason: user.isAccountActive() ? 'Account not verified' : 'Account deactivated'
      })
      throw new Error('Account is not active or not verified')
    }

    // 5. 토큰 생성
    const tokenPayload = {
      userId: user.getId().getValue(),
      email: user.getEmail().getValue()
    }

    const accessToken = await this.tokenService.generateAccessToken(tokenPayload)
    const refreshToken = await this.tokenService.generateRefreshToken(tokenPayload)

    // 6. 세션 생성
    const sessionToken = SessionToken.create(refreshToken)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    await this.sessionRepository.create(user.getId(), sessionToken, expiresAt)

    // 7. 마지막 로그인 시간 업데이트
    user.updateLastLogin()
    await this.authUserRepository.updateLastLogin(user.getId())

    // 8. 조합원 정보 조회
    const member = await this.memberRepository.findByUserId(user.getId())

    // 9. 성공 로깅
    await this.auditService.logAuthEvent('LOGIN', user.getId(), {
      email: request.email
    })

    // 10. 응답 반환
    return {
      user: {
        id: user.getId().getValue(),
        email: user.getEmail().getValue(),
        phoneNumber: user.getPhoneNumber().getValue(),
        isVerified: user.isVerified(),
        member
      },
      accessToken,
      refreshToken
    }
  }
}