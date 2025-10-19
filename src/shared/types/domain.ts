/**
 * Domain-specific types and enums
 */

// User related types
export enum UserStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  INACTIVE = 'INACTIVE'
}

export enum VerificationStatus {
  UNVERIFIED = 'UNVERIFIED',
  PENDING = 'PENDING',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED'
}

// Investment related types
export enum InvestmentType {
  CONTRIBUTION = 'CONTRIBUTION', // 출자금
  MEMBER_LOAN = 'MEMBER_LOAN'    // 조합원대출
}

export enum InvestmentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  FAILED = 'FAILED'
}

// Project related types
export enum ProjectStatus {
  PLANNING = 'PLANNING',
  FUNDING = 'FUNDING',
  CONSTRUCTION = 'CONSTRUCTION',
  OPERATIONAL = 'OPERATIONAL',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum ProjectType {
  SOLAR_ROOFTOP = 'SOLAR_ROOFTOP',
  SOLAR_GROUND = 'SOLAR_GROUND',
  SOLAR_FLOATING = 'SOLAR_FLOATING'
}

// Payment related types
export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED'
}

export enum PaymentMethod {
  VIRTUAL_ACCOUNT = 'VIRTUAL_ACCOUNT',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CARD = 'CARD'
}

// Notification related types
export enum NotificationType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP'
}

export enum NotificationStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED'
}

// Document related types
export enum DocumentType {
  MEMBERSHIP_CERTIFICATE = 'MEMBERSHIP_CERTIFICATE',
  CONTRIBUTION_CERTIFICATE = 'CONTRIBUTION_CERTIFICATE',
  LOAN_CERTIFICATE = 'LOAN_CERTIFICATE',
  INVESTMENT_AGREEMENT = 'INVESTMENT_AGREEMENT'
}

// Currency type
export type Currency = 'KRW' | 'USD' | 'EUR';

// Common ID types
export type UserId = string;
export type ProjectId = string;
export type InvestmentId = string;
export type PaymentId = string;
export type NotificationId = string;
export type DocumentId = string;