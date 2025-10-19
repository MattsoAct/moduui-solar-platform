import { Password } from '../../domain/value-objects/Password'
import { SessionToken } from '../../domain/value-objects/SessionToken'
import { UserId } from '../../domain/value-objects/UserId'
import { Email } from '../../domain/value-objects/Email'

export interface PasswordService {
  hash(password: Password): Promise<string>
  verify(password: Password, hashedPassword: string): Promise<boolean>
}

export interface TokenService {
  generateAccessToken(payload: { userId: string; email: string }): Promise<string>
  generateRefreshToken(payload: { userId: string; email: string }): Promise<string>
  verifyAccessToken(token: string): Promise<{ userId: string; email: string } | null>
  verifyRefreshToken(token: string): Promise<{ userId: string; email: string } | null>
}

export interface NotificationService {
  sendWelcomeNotification(
    userId: UserId,
    email: Email,
    name: string,
    phoneNumber: string
  ): Promise<void>
}

export interface AuditService {
  logAuthEvent(
    event: 'LOGIN' | 'LOGIN_FAILED' | 'REGISTER' | 'LOGOUT',
    userId?: UserId,
    metadata?: Record<string, any>
  ): Promise<void>
}