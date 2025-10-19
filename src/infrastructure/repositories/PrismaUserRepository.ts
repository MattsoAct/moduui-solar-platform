import { PrismaClient } from '@prisma/client';
import { UserRepository } from '../../domain/interfaces/repositories';
import { User } from '../../domain/entities/User';
import { UserId, Email, PhoneNumber } from '../../domain/value-objects';
import { UserMapper } from '../mappers/UserMapper';

/**
 * PrismaUserRepository
 * Implements UserRepository interface using Prisma ORM
 */
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find user by ID (Optimized)
   */
  async findById(id: UserId): Promise<User | null> {
    try {
      // Optimized query with specific field selection
      const prismaUser = await this.prisma.user.findUnique({
        where: { id: id.value },
        select: {
          id: true,
          email: true,
          phoneNumber: true,
          isVerified: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          member: {
            select: {
              id: true,
              memberNumber: true,
              name: true,
              residentNumberEncrypted: true,
              address: true,
              bankAccount: true,
              memberGrade: true,
              joinDate: true,
              status: true,
              createdAt: true
            }
          }
        }
      });

      if (!prismaUser) {
        return null;
      }

      const validation = UserMapper.validatePrismaData(prismaUser);
      if (!validation.isValid) {
        console.warn('Invalid user data found:', validation.errors);
        return null;
      }

      return UserMapper.toDomain(prismaUser);
    } catch (error) {
      console.error('Error finding user by ID:', error);
      throw new Error(`Failed to find user by ID: ${id.value}`);
    }
  }

  /**
   * Find user by email address
   */
  async findByEmail(email: Email): Promise<User | null> {
    try {
      const prismaUser = await this.prisma.user.findUnique({
        where: { email: email.value },
        include: { member: true }
      });

      if (!prismaUser) {
        return null;
      }

      const validation = UserMapper.validatePrismaData(prismaUser);
      if (!validation.isValid) {
        console.warn('Invalid user data found:', validation.errors);
        return null;
      }

      return UserMapper.toDomain(prismaUser);
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw new Error(`Failed to find user by email: ${email.value}`);
    }
  }

  /**
   * Find user by phone number
   */
  async findByPhoneNumber(phoneNumber: PhoneNumber): Promise<User | null> {
    try {
      const prismaUser = await this.prisma.user.findFirst({
        where: { phoneNumber: phoneNumber.value },
        include: { member: true }
      });

      if (!prismaUser) {
        return null;
      }

      const validation = UserMapper.validatePrismaData(prismaUser);
      if (!validation.isValid) {
        console.warn('Invalid user data found:', validation.errors);
        return null;
      }

      return UserMapper.toDomain(prismaUser);
    } catch (error) {
      console.error('Error finding user by phone number:', error);
      throw new Error(`Failed to find user by phone number: ${phoneNumber.value}`);
    }
  }

  /**
   * Find all verified users
   */
  async findVerifiedUsers(): Promise<User[]> {
    try {
      const prismaUsers = await this.prisma.user.findMany({
        where: { isVerified: true },
        include: { member: true },
        orderBy: { createdAt: 'desc' }
      });

      return UserMapper.toDomainList(prismaUsers.filter(user => {
        const validation = UserMapper.validatePrismaData(user);
        if (!validation.isValid) {
          console.warn('Invalid user data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding verified users:', error);
      throw new Error('Failed to find verified users');
    }
  }

  /**
   * Find users by verification status
   */
  async findByVerificationStatus(status: string): Promise<User[]> {
    try {
      const isVerified = status.toLowerCase() === 'verified';
      
      const prismaUsers = await this.prisma.user.findMany({
        where: { isVerified },
        include: { member: true },
        orderBy: { createdAt: 'desc' }
      });

      return UserMapper.toDomainList(prismaUsers.filter(user => {
        const validation = UserMapper.validatePrismaData(user);
        if (!validation.isValid) {
          console.warn('Invalid user data found:', validation.errors);
          return false;
        }
        return true;
      }));
    } catch (error) {
      console.error('Error finding users by verification status:', error);
      throw new Error(`Failed to find users by verification status: ${status}`);
    }
  }

  /**
   * Check if email already exists (Optimized)
   */
  async existsByEmail(email: Email): Promise<boolean> {
    try {
      // Use EXISTS for better performance than COUNT
      const result = await this.prisma.$queryRaw<[{ exists: boolean }]>`
        SELECT EXISTS(SELECT 1 FROM users WHERE email = ${email.value})
      `;

      return result[0].exists;
    } catch (error) {
      console.error('Error checking email existence:', error);
      throw new Error(`Failed to check email existence: ${email.value}`);
    }
  }

  /**
   * Check if phone number already exists (Optimized)
   */
  async existsByPhoneNumber(phoneNumber: PhoneNumber): Promise<boolean> {
    try {
      // Use EXISTS for better performance than COUNT
      const result = await this.prisma.$queryRaw<[{ exists: boolean }]>`
        SELECT EXISTS(SELECT 1 FROM users WHERE phone_number = ${phoneNumber.value})
      `;

      return result[0].exists;
    } catch (error) {
      console.error('Error checking phone number existence:', error);
      throw new Error(`Failed to check phone number existence: ${phoneNumber.value}`);
    }
  }

  /**
   * Save user entity
   */
  async save(user: User): Promise<void> {
    try {
      const userData = UserMapper.toPersistence(user);
      
      await this.prisma.user.upsert({
        where: { id: userData.id },
        create: {
          ...userData,
          passwordHash: '', // This should be handled separately in auth layer
          createdAt: user.getCreatedAt()
        },
        update: UserMapper.toUpdateData(user)
      });
    } catch (error) {
      console.error('Error saving user:', error);
      throw new Error(`Failed to save user: ${user.getId().value}`);
    }
  }

  /**
   * Delete user by ID
   */
  async delete(id: UserId): Promise<void> {
    try {
      await this.prisma.user.delete({
        where: { id: id.value }
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      throw new Error(`Failed to delete user: ${id.value}`);
    }
  }

  /**
   * Create user with member data
   */
  async createUserWithMember(
    user: User, 
    passwordHash: string,
    memberData: {
      memberNumber: string;
      residentNumberEncrypted: string;
      address: any;
      bankAccount: any;
      joinDate: Date;
    }
  ): Promise<void> {
    try {
      await this.prisma.$transaction(async (tx) => {
        // Create user
        const userData = UserMapper.toPersistence(user);
        await tx.user.create({
          data: {
            ...userData,
            passwordHash,
            createdAt: user.getCreatedAt()
          }
        });

        // Create member
        const memberCreateData = UserMapper.toMemberData(user, memberData.memberNumber, memberData);
        await tx.member.create({
          data: memberCreateData
        });
      });
    } catch (error) {
      console.error('Error creating user with member:', error);
      throw new Error(`Failed to create user with member: ${user.getId().value}`);
    }
  }

  /**
   * Update user verification status
   */
  async updateVerificationStatus(id: UserId, isVerified: boolean): Promise<void> {
    try {
      await this.prisma.user.update({
        where: { id: id.value },
        data: { 
          isVerified,
          updatedAt: new Date()
        }
      });
    } catch (error) {
      console.error('Error updating verification status:', error);
      throw new Error(`Failed to update verification status for user: ${id.value}`);
    }
  }

  /**
   * Find users with pagination
   */
  async findWithPagination(
    page: number, 
    limit: number, 
    filters?: {
      isVerified?: boolean;
      isActive?: boolean;
      searchTerm?: string;
    }
  ): Promise<{ users: User[]; total: number; page: number; limit: number }> {
    try {
      const skip = (page - 1) * limit;
      
      const where: any = {};
      
      if (filters?.isVerified !== undefined) {
        where.isVerified = filters.isVerified;
      }
      
      if (filters?.isActive !== undefined) {
        where.isActive = filters.isActive;
      }
      
      if (filters?.searchTerm) {
        where.OR = [
          { email: { contains: filters.searchTerm, mode: 'insensitive' } },
          { member: { name: { contains: filters.searchTerm, mode: 'insensitive' } } }
        ];
      }

      const [prismaUsers, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          include: { member: true },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' }
        }),
        this.prisma.user.count({ where })
      ]);

      const users = UserMapper.toDomainList(prismaUsers.filter(user => {
        const validation = UserMapper.validatePrismaData(user);
        if (!validation.isValid) {
          console.warn('Invalid user data found:', validation.errors);
          return false;
        }
        return true;
      }));

      return { users, total, page, limit };
    } catch (error) {
      console.error('Error finding users with pagination:', error);
      throw new Error('Failed to find users with pagination');
    }
  }
}