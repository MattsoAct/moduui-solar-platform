import { PrismaClient } from '@prisma/client'
import { AuthUser } from '../../domain/entities/AuthUser'
import { Email } from '../../domain/value-objects/Email'
import { PhoneNumber } from '../../domain/value-objects/PhoneNumber'
import { UserId } from '../../domain/value-objects/UserId'
import { VerificationStatus } from '../../domain/value-objects/VerificationStatus'
import { AuthUserRepository } from '../../application/interfaces/auth-repositories'

export class PrismaAuthUserRepository implements AuthUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  public async findById(id: UserId): Promise<AuthUser | null> {
    const userData = await this.prisma.user.findUnique({
      where: { id: id.getValue() }
    })

    if (!userData) return null

    return this.toDomain(userData)
  }

  public async findByEmail(email: Email): Promise<AuthUser | null> {
    const userData = await this.prisma.user.findUnique({
      where: { email: email.getValue() }
    })

    if (!userData) return null

    return this.toDomain(userData)
  }

  public async save(user: AuthUser): Promise<void> {
    const userData = this.toPersistence(user)

    await this.prisma.user.upsert({
      where: { id: userData.id },
      create: userData,
      update: {
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        passwordHash: userData.passwordHash,
        isVerified: userData.isVerified,
        isActive: userData.isActive,
        lastLoginAt: userData.lastLoginAt
      }
    })
  }

  public async updateLastLogin(id: UserId): Promise<void> {
    await this.prisma.user.update({
      where: { id: id.getValue() },
      data: { lastLoginAt: new Date() }
    })
  }

  private toDomain(data: any): AuthUser {
    return AuthUser.reconstitute({
      id: UserId.fromString(data.id),
      email: Email.create(data.email),
      phoneNumber: PhoneNumber.create(data.phoneNumber),
      passwordHash: data.passwordHash,
      verificationStatus: data.isVerified 
        ? VerificationStatus.verified() 
        : VerificationStatus.pending(),
      isActive: data.isActive,
      lastLoginAt: data.lastLoginAt,
      createdAt: data.createdAt
    })
  }

  private toPersistence(user: AuthUser) {
    return {
      id: user.getId().getValue(),
      email: user.getEmail().getValue(),
      phoneNumber: user.getPhoneNumber().getValue(),
      passwordHash: user.getPasswordHash(),
      isVerified: user.isVerified(),
      isActive: user.isAccountActive(),
      lastLoginAt: user.getLastLoginAt(),
      createdAt: user.getCreatedAt()
    }
  }
}