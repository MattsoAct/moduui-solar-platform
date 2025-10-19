import { AuthUser } from '../../domain/entities/AuthUser'
import { Email } from '../../domain/value-objects/Email'
import { PhoneNumber } from '../../domain/value-objects/PhoneNumber'
import { Password } from '../../domain/value-objects/Password'
import { UserId } from '../../domain/value-objects/UserId'
import { VerificationStatus } from '../../domain/value-objects/VerificationStatus'
import { AuthUserRepository, MemberRepository } from '../interfaces/auth-repositories'
import { PasswordService, NotificationService, AuditService } from '../interfaces/auth-services'
import { RegisterRequest, RegisterResponse } from '../dto/auth.dto'

export class RegisterUseCase {
  constructor(
    private readonly authUserRepository: AuthUserRepository,
    private readonly memberRepository: MemberRepository,
    private readonly passwordService: PasswordService,
    private readonly notificationService: NotificationService,
    private readonly auditService: AuditService
  ) {}

  public async execute(request: RegisterRequest): Promise<RegisterResponse> {
    // 1. 입력 검증
    const email = Email.create(request.email)
    const phoneNumber = PhoneNumber.create(request.phoneNumber)
    const password = Password.create(request.password)

    // 2. 중복 확인
    const existingUserByEmail = await this.authUserRepository.findByEmail(email)
    if (existingUserByEmail) {
      throw new Error('Email already exists')
    }

    // 3. 비밀번호 해싱
    const hashedPassword = await this.passwordService.hash(password)

    // 4. 사용자 엔티티 생성
    const userId = UserId.generate()
    const user = AuthUser.create({
      id: userId,
      email,
      phoneNumber,
      passwordHash: hashedPassword,
      verificationStatus: VerificationStatus.pending(), // 실제로는 본인인증 후 verified로 변경
      isActive: true,
      createdAt: new Date()
    })

    // 5. 조합원 번호 생성
    const currentYear = new Date().getFullYear()
    // 실제로는 memberRepository에서 카운트를 가져와야 함
    const memberCount = Math.floor(Math.random() * 1000) // 임시
    const memberNumber = `M${currentYear}${String(memberCount + 1).padStart(3, '0')}`

    // 6. 사용자 및 조합원 정보 저장
    await this.authUserRepository.save(user)

    const member = await this.memberRepository.create({
      userId,
      memberNumber,
      name: request.name,
      residentNumberEncrypted: `encrypted_${request.residentNumber}`, // 실제로는 암호화 필요
      address: request.address,
      bankAccount: request.bankAccount
    })

    // 7. 환영 알림 발송
    try {
      await this.notificationService.sendWelcomeNotification(
        userId,
        email,
        request.name,
        phoneNumber.getValue()
      )
    } catch (error) {
      console.error('Failed to send welcome notification:', error)
      // 알림 실패는 회원가입을 실패시키지 않음
    }

    // 8. 성공 로깅
    await this.auditService.logAuthEvent('REGISTER', userId, {
      email: request.email
    })

    // 9. 응답 반환
    return {
      user: {
        id: userId.getValue(),
        email: email.getValue(),
        phoneNumber: phoneNumber.getValue(),
        isVerified: user.isVerified(),
        member
      }
    }
  }
}