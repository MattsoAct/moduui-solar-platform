import { User } from '../../domain/entities/User';
import { UserId, Email, PhoneNumber, VerificationStatus } from '../../domain/value-objects';
import type { User as PrismaUser, Member as PrismaMember } from '@prisma/client';

/**
 * UserMapper
 * Maps between User domain entity and Prisma User model
 */
export class UserMapper {
  /**
   * Maps Prisma User model to User domain entity
   */
  public static toDomain(prismaUser: PrismaUser & { member?: PrismaMember | null }): User {
    return User.create({
      id: new UserId(prismaUser.id),
      email: new Email(prismaUser.email),
      name: prismaUser.member?.name || '',
      phoneNumber: new PhoneNumber(prismaUser.phoneNumber),
      verificationStatus: prismaUser.isVerified 
        ? VerificationStatus.verified() 
        : VerificationStatus.pending(),
      createdAt: prismaUser.createdAt,
      updatedAt: prismaUser.updatedAt
    });
  }

  /**
   * Maps User domain entity to Prisma User model data
   */
  public static toPersistence(user: User): {
    id: string;
    email: string;
    phoneNumber: string;
    isVerified: boolean;
    isActive: boolean;
    updatedAt: Date;
  } {
    return {
      id: user.getId().value,
      email: user.getEmail().value,
      phoneNumber: user.getPhoneNumber().value,
      isVerified: user.getVerificationStatus().isVerified(),
      isActive: true, // Default to active
      updatedAt: user.getUpdatedAt()
    };
  }

  /**
   * Maps User domain entity to Member creation data
   */
  public static toMemberData(user: User, memberNumber: string, additionalData: {
    residentNumberEncrypted: string;
    address: any;
    bankAccount: any;
    joinDate: Date;
  }): {
    id: string;
    userId: string;
    memberNumber: string;
    name: string;
    residentNumberEncrypted: string;
    address: any;
    bankAccount: any;
    joinDate: Date;
    status: string;
  } {
    return {
      id: crypto.randomUUID(),
      userId: user.getId().value,
      memberNumber,
      name: user.getName(),
      residentNumberEncrypted: additionalData.residentNumberEncrypted,
      address: additionalData.address,
      bankAccount: additionalData.bankAccount,
      joinDate: additionalData.joinDate,
      status: 'ACTIVE'
    };
  }

  /**
   * Maps User domain entity for update operations
   */
  public static toUpdateData(user: User): {
    phoneNumber: string;
    isVerified: boolean;
    updatedAt: Date;
  } {
    return {
      phoneNumber: user.getPhoneNumber().value,
      isVerified: user.getVerificationStatus().isVerified(),
      updatedAt: user.getUpdatedAt()
    };
  }

  /**
   * Maps multiple Prisma Users to domain entities
   */
  public static toDomainList(prismaUsers: (PrismaUser & { member?: PrismaMember | null })[]): User[] {
    return prismaUsers.map(user => this.toDomain(user));
  }

  /**
   * Validates that Prisma data can be mapped to domain entity
   */
  public static validatePrismaData(prismaUser: PrismaUser & { member?: PrismaMember | null }): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!prismaUser.id) {
      errors.push('User ID is required');
    }

    if (!prismaUser.email) {
      errors.push('User email is required');
    }

    if (!prismaUser.phoneNumber) {
      errors.push('User phone number is required');
    }

    if (!prismaUser.member?.name) {
      errors.push('Member name is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}