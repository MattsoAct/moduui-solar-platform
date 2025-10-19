import { Email } from '../value-objects/Email'
import { PhoneNumber } from '../value-objects/PhoneNumber'
import { UserId } from '../value-objects/UserId'
import { VerificationStatus } from '../value-objects/VerificationStatus'

export interface AuthUserProps {
  id: UserId
  email: Email
  phoneNumber: PhoneNumber
  passwordHash: string
  verificationStatus: VerificationStatus
  isActive: boolean
  lastLoginAt?: Date
  createdAt: Date
}

export class AuthUser {
  private constructor(private readonly props: AuthUserProps) {}

  public static create(props: AuthUserProps): AuthUser {
    return new AuthUser(props)
  }

  public static reconstitute(props: AuthUserProps): AuthUser {
    return new AuthUser(props)
  }

  // Getters
  public getId(): UserId {
    return this.props.id
  }

  public getEmail(): Email {
    return this.props.email
  }

  public getPhoneNumber(): PhoneNumber {
    return this.props.phoneNumber
  }

  public getPasswordHash(): string {
    return this.props.passwordHash
  }

  public getVerificationStatus(): VerificationStatus {
    return this.props.verificationStatus
  }

  public isAccountActive(): boolean {
    return this.props.isActive
  }

  public getLastLoginAt(): Date | undefined {
    return this.props.lastLoginAt
  }

  public getCreatedAt(): Date {
    return this.props.createdAt
  }

  // Business logic methods
  public canLogin(): boolean {
    return this.props.isActive && this.props.verificationStatus.isVerified()
  }

  public updateLastLogin(): void {
    this.props.lastLoginAt = new Date()
  }

  public deactivate(): void {
    this.props.isActive = false
  }

  public activate(): void {
    this.props.isActive = true
  }

  public verify(): void {
    this.props.verificationStatus = VerificationStatus.verified()
  }

  public changePassword(newPasswordHash: string): void {
    this.props.passwordHash = newPasswordHash
  }

  // Validation methods
  public validatePassword(hashedPassword: string): boolean {
    return this.props.passwordHash === hashedPassword
  }

  public isVerified(): boolean {
    return this.props.verificationStatus.isVerified()
  }

  public toPlainObject() {
    return {
      id: this.props.id.getValue(),
      email: this.props.email.getValue(),
      phoneNumber: this.props.phoneNumber.getValue(),
      isVerified: this.props.verificationStatus.isVerified(),
      isActive: this.props.isActive,
      lastLoginAt: this.props.lastLoginAt,
      createdAt: this.props.createdAt
    }
  }
}