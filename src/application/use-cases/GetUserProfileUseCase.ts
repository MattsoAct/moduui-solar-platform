import { UserRepository } from '../../domain/interfaces/repositories';
import { UserId } from '../../domain/value-objects';
import { Result, Success, Failure } from '../../shared/types/common';
import { GetUserProfileRequest, GetUserProfileResponse, UserProfileDto } from '../dto/dashboard.dto';

/**
 * GetUserProfileUseCase
 * Retrieves detailed user profile information
 */
export class GetUserProfileUseCase {
  constructor(
    private readonly userRepository: UserRepository
  ) {}

  async execute(request: GetUserProfileRequest): Promise<Result<GetUserProfileResponse>> {
    try {
      // Find user
      const user = await this.userRepository.findById(request.userId);

      if (!user) {
        return new Failure(new Error('User not found'));
      }

      // Create user profile DTO
      const userProfile = new UserProfileDto(
        user.getId().value,
        user.getEmail().value,
        user.getPhoneNumber()?.value,
        user.getVerificationStatus().isVerified(),
        user.getCreatedAt(),
        undefined // Member profile would be fetched from member repository
      );

      // Create response
      const response = new GetUserProfileResponse(userProfile);

      return new Success(response);

    } catch (error) {
      console.error('Error in GetUserProfileUseCase:', error);
      return new Failure(error as Error);
    }
  }
}