import { UserId } from '../../domain/value-objects/UserId'
import { AuthUserRepository, MemberRepository } from '../interfaces/auth-repositories'
import { GetCurrentUserResponse } from '../dto/auth.dto'

export class GetCurrentUserUseCase {
  constructor(
    private readonly authUserRepository: AuthUserRepository,
    private readonly memberRepository: MemberRepository
  ) {}

  public async execute(userId: string): Promise<GetCurrentUserResponse> {
    // 1. 사용자 ID 검증
    const userIdVO = UserId.fromString(userId)

    // 2. 사용자 조회
    const user = await this.authUserRepository.findById(userIdVO)
    if (!user) {
      throw new Error('User not found')
    }

    // 3. 조합원 정보 조회
    const member = await this.memberRepository.findByUserId(userIdVO)

    // 4. 응답 반환
    return {
      user: {
        id: user.getId().getValue(),
        email: user.getEmail().getValue(),
        phoneNumber: user.getPhoneNumber().getValue(),
        isVerified: user.isVerified(),
        member
      }
    }
  }
}