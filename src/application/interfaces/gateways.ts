/**
 * Application layer gateway interfaces
 * These interfaces define contracts for external service integrations
 */

import { Result } from '@/shared/types/common';
import { Money, UserId, InvestmentId, Email, PhoneNumber } from '@/domain/value-objects';

// Payment Gateway interfaces
export interface PaymentRequest {
  amount: Money;
  currency: string;
  method: PaymentMethod;
  userId: UserId;
  investmentId: InvestmentId;
  description?: string;
  callbackUrl?: string;
}

export interface PaymentResult {
  paymentId: string;
  status: PaymentStatus;
  transactionId?: string;
  virtualAccountNumber?: string;
  bankCode?: string;
  bankName?: string;
  errorMessage?: string;
  processedAt?: Date;
}

export interface VirtualAccountInfo {
  accountNumber: string;
  bankCode: string;
  bankName: string;
  holderName: string;
  expiryDate: Date;
  amount: Money;
}

export interface PaymentGateway {
  /**
   * Process a payment transaction
   */
  processPayment(request: PaymentRequest): Promise<Result<PaymentResult>>;
  
  /**
   * Check the status of a payment
   */
  checkPaymentStatus(paymentId: string): Promise<Result<PaymentStatus>>;
  
  /**
   * Cancel a pending payment
   */
  cancelPayment(paymentId: string): Promise<Result<boolean>>;
  
  /**
   * Create a virtual account for investment deposits
   */
  createVirtualAccount(userId: UserId, amount: Money, expiryHours?: number): Promise<Result<VirtualAccountInfo>>;
  
  /**
   * Verify payment webhook signature
   */
  verifyWebhookSignature(payload: string, signature: string): boolean;
  
  /**
   * Process payment webhook notification
   */
  processWebhookNotification(payload: any): Promise<Result<PaymentResult>>;
}

export enum PaymentMethod {
  VIRTUAL_ACCOUNT = 'VIRTUAL_ACCOUNT',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CARD = 'CARD'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

// Notification Service interfaces
export interface NotificationRequest {
  type: NotificationType;
  recipient: Email | PhoneNumber;
  subject?: string;
  message: string;
  templateId?: string;
  templateData?: Record<string, any>;
  priority?: NotificationPriority;
  scheduledAt?: Date;
}

export interface NotificationResult {
  notificationId: string;
  status: NotificationStatus;
  sentAt?: Date;
  errorMessage?: string;
  retryCount?: number;
}

export interface NotificationService {
  /**
   * Send a single notification
   */
  sendNotification(request: NotificationRequest): Promise<Result<NotificationResult>>;
  
  /**
   * Send multiple notifications in batch
   */
  sendBulkNotifications(requests: NotificationRequest[]): Promise<Result<NotificationResult[]>>;
  
  /**
   * Get notification delivery status
   */
  getNotificationStatus(notificationId: string): Promise<Result<NotificationResult>>;
  
  /**
   * Schedule a notification for future delivery
   */
  scheduleNotification(request: NotificationRequest, scheduledAt: Date): Promise<Result<string>>;
  
  /**
   * Cancel a scheduled notification
   */
  cancelScheduledNotification(notificationId: string): Promise<Result<boolean>>;

  /**
   * Send investment approval notification
   */
  sendInvestmentApprovalNotification(userId: string, investmentId: string, amount: number): Promise<void>;

  /**
   * Send investment cancellation notification
   */
  sendInvestmentCancellationNotification(userId: string, investmentId: string): Promise<void>;
}

export enum NotificationType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP'
}

export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

export enum NotificationStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

// Verification Service interfaces
export interface VerificationRequest {
  userId: UserId;
  type: VerificationType;
  data: VerificationData;
}

export interface VerificationData {
  // For identity verification
  name?: string;
  birthDate?: string;
  phoneNumber?: PhoneNumber;
  
  // For phone verification
  phoneNumber?: PhoneNumber;
  
  // For email verification
  email?: Email;
  
  // For document verification
  documentType?: string;
  documentNumber?: string;
  documentImages?: string[];
}

export interface VerificationResult {
  verificationId: string;
  status: VerificationStatus;
  verifiedAt?: Date;
  expiresAt?: Date;
  reason?: string;
  confidence?: number;
}

export interface VerificationService {
  /**
   * Initiate a verification process
   */
  initiateVerification(request: VerificationRequest): Promise<Result<VerificationResult>>;
  
  /**
   * Check verification status
   */
  checkVerificationStatus(verificationId: string): Promise<Result<VerificationResult>>;
  
  /**
   * Confirm verification with code (for phone/email)
   */
  confirmVerification(verificationId: string, code: string): Promise<Result<VerificationResult>>;
  
  /**
   * Send verification code (for phone/email)
   */
  sendVerificationCode(userId: UserId, type: VerificationType, recipient: Email | PhoneNumber): Promise<Result<string>>;
  
  /**
   * Verify identity documents
   */
  verifyIdentityDocuments(userId: UserId, documents: string[]): Promise<Result<VerificationResult>>;
}

export enum VerificationType {
  IDENTITY = 'IDENTITY',
  PHONE = 'PHONE',
  EMAIL = 'EMAIL',
  DOCUMENT = 'DOCUMENT'
}

export enum VerificationStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  VERIFIED = 'VERIFIED',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED'
}

// Document Generation Service interfaces
export interface DocumentRequest {
  type: DocumentType;
  userId: UserId;
  investmentId?: InvestmentId;
  templateData: DocumentTemplateData;
  format?: DocumentFormat;
}

export interface DocumentTemplateData {
  // User information
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  
  // Investment information
  investmentAmount?: Money;
  investmentType?: string;
  investmentDate?: Date;
  projectName?: string;
  
  // Certificate information
  certificateNumber?: string;
  issueDate?: Date;
  validUntil?: Date;
  
  // Additional data
  [key: string]: any;
}

export interface DocumentResult {
  documentId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  generatedAt: Date;
  expiresAt?: Date;
}

export interface DocumentService {
  /**
   * Generate a document from template
   */
  generateDocument(request: DocumentRequest): Promise<Result<DocumentResult>>;
  
  /**
   * Get document information
   */
  getDocument(documentId: string): Promise<Result<DocumentResult>>;
  
  /**
   * Download document content
   */
  downloadDocument(documentId: string): Promise<Result<Buffer>>;
  
  /**
   * Delete a document
   */
  deleteDocument(documentId: string): Promise<Result<boolean>>;
  
  /**
   * Generate multiple documents in batch
   */
  generateBatchDocuments(requests: DocumentRequest[]): Promise<Result<DocumentResult[]>>;
}

export enum DocumentType {
  MEMBERSHIP_CERTIFICATE = 'MEMBERSHIP_CERTIFICATE',
  CONTRIBUTION_CERTIFICATE = 'CONTRIBUTION_CERTIFICATE',
  LOAN_CERTIFICATE = 'LOAN_CERTIFICATE',
  INVESTMENT_RECEIPT = 'INVESTMENT_RECEIPT',
  DIVIDEND_STATEMENT = 'DIVIDEND_STATEMENT'
}

export enum DocumentFormat {
  PDF = 'PDF',
  DOCX = 'DOCX',
  HTML = 'HTML'
}

// External API Gateway interfaces
export interface ApiRequest {
  url: string;
  method: HttpMethod;
  data?: any;
  headers?: Record<string, string>;
  timeout?: number;
  retries?: number;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
  duration: number;
}

export interface ExternalApiGateway {
  /**
   * Make HTTP request to external API
   */
  makeRequest<T>(request: ApiRequest): Promise<Result<ApiResponse<T>>>;
  
  /**
   * Make authenticated request
   */
  makeAuthenticatedRequest<T>(request: ApiRequest, token: string): Promise<Result<ApiResponse<T>>>;
  
  /**
   * Health check for external service
   */
  healthCheck(serviceUrl: string): Promise<Result<boolean>>;
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
  PATCH = 'PATCH'
}

// File Storage Gateway interfaces
export interface FileUploadRequest {
  fileName: string;
  fileContent: Buffer;
  mimeType: string;
  folder?: string;
  metadata?: Record<string, string>;
  isPublic?: boolean;
}

export interface FileUploadResult {
  fileId: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: Date;
  metadata?: Record<string, string>;
}

export interface FileStorageGateway {
  /**
   * Upload a file to storage
   */
  uploadFile(request: FileUploadRequest): Promise<Result<FileUploadResult>>;
  
  /**
   * Download file content
   */
  downloadFile(fileId: string): Promise<Result<Buffer>>;
  
  /**
   * Delete a file
   */
  deleteFile(fileId: string): Promise<Result<boolean>>;
  
  /**
   * Get public URL for file
   */
  getFileUrl(fileId: string): Promise<Result<string>>;
  
  /**
   * Get file metadata
   */
  getFileMetadata(fileId: string): Promise<Result<FileUploadResult>>;
  
  /**
   * List files in folder
   */
  listFiles(folder?: string, limit?: number): Promise<Result<FileUploadResult[]>>;
}