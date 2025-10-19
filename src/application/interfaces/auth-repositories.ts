import { AuthUser } from '../../domain/entities/AuthUser'
import { Email } from '../../domain/value-objects/Email'
import { UserId } from '../../domain/value-objects/UserId'
import { SessionToken } from '../../domain/value-objects/SessionToken'

export interface AuthUserRepository {
  findById(id: UserId): Promise<AuthUser | null>
  findByEmail(email: Email): Promise<AuthUser | null>
  save(user: AuthUser): Promise<void>
  updateLastLogin(id: UserId): Promise<void>
}

export interface SessionRepository {
  create(userId: UserId, token: SessionToken, expiresAt: Date): Promise<void>
  findByToken(token: SessionToken): Promise<{ userId: UserId; expiresAt: Date } | null>
  deleteByToken(token: SessionToken): Promise<void>
  deleteExpiredSessions(): Promise<void>
}

export interface MemberRepository {
  findByUserId(userId: UserId): Promise<{
    id: string
    name: string
    memberNumber: string
    status: string
  } | null>
  create(data: {
    userId: UserId
    memberNumber: string
    name: string
    residentNumberEncrypted: string
    address: string
    bankAccount: string
  }): Promise<{
    id: string
    memberNumber: string
    name: string
    joinDate: Date
    status: string
  }>
}