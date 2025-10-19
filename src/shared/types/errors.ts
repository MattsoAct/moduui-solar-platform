/**
 * Error types and classes for the Clean Architecture implementation
 */

import { ERROR_CODES } from '@/shared/constants';

// Base error class
export abstract class AppError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
  
  constructor(message: string, public readonly cause?: Error) {
    super(message);
    this.name = this.constructor.name;
    
    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

// Domain layer errors
export abstract class DomainError extends AppError {
  readonly statusCode = 400;
}

export class ValidationError extends DomainError {
  readonly code = ERROR_CODES.VALIDATION_ERROR;
  
  constructor(message: string, public readonly field?: string) {
    super(message);
  }
}

export class BusinessRuleViolationError extends DomainError {
  readonly code = ERROR_CODES.INVALID_INPUT;
  
  constructor(message: string, public readonly rule?: string) {
    super(message);
  }
}

// Application layer errors
export abstract class ApplicationError extends AppError {
  readonly statusCode = 400;
}

export class UserNotFoundError extends ApplicationError {
  readonly code = ERROR_CODES.UNAUTHORIZED;
  readonly statusCode = 404;
  
  constructor(userId: string) {
    super(`User not found: ${userId}`);
  }
}

export class ProjectNotFoundError extends ApplicationError {
  readonly code = ERROR_CODES.PROJECT_NOT_AVAILABLE;
  readonly statusCode = 404;
  
  constructor(projectId: string) {
    super(`Project not found: ${projectId}`);
  }
}

export class InvestmentNotAllowedError extends ApplicationError {
  readonly code = ERROR_CODES.BIZ_002;
  
  constructor(reason: string) {
    super(`Investment not allowed: ${reason}`);
  }
}

export class InsufficientFundsError extends ApplicationError {
  readonly code = ERROR_CODES.INSUFFICIENT_FUNDS;
  
  constructor(available: number, required: number) {
    super(`Insufficient funds. Available: ${available}, Required: ${required}`);
  }
}

export class UserNotVerifiedError extends ApplicationError {
  readonly code = ERROR_CODES.USER_NOT_VERIFIED;
  
  constructor(userId: string) {
    super(`User not verified: ${userId}`);
  }
}

// Infrastructure layer errors
export abstract class InfrastructureError extends AppError {
  readonly statusCode = 500;
}

export class DatabaseError extends InfrastructureError {
  readonly code = ERROR_CODES.DATABASE_ERROR;
  
  constructor(message: string, cause?: Error) {
    super(`Database error: ${message}`, cause);
  }
}

export class ExternalServiceError extends InfrastructureError {
  readonly code = ERROR_CODES.EXTERNAL_SERVICE_ERROR;
  
  constructor(service: string, message: string, cause?: Error) {
    super(`External service error (${service}): ${message}`, cause);
  }
}

export class PaymentGatewayError extends InfrastructureError {
  readonly code = ERROR_CODES.EXTERNAL_SERVICE_ERROR;
  
  constructor(message: string, public readonly paymentId?: string, cause?: Error) {
    super(`Payment gateway error: ${message}`, cause);
  }
}

// Authentication errors
export class AuthenticationError extends ApplicationError {
  readonly code = ERROR_CODES.INVALID_CREDENTIALS;
  readonly statusCode = 401;
  
  constructor(message: string = 'Invalid credentials') {
    super(message);
  }
}

export class TokenExpiredError extends ApplicationError {
  readonly code = ERROR_CODES.TOKEN_EXPIRED;
  readonly statusCode = 401;
  
  constructor() {
    super('Token has expired');
  }
}

export class UnauthorizedError extends ApplicationError {
  readonly code = ERROR_CODES.UNAUTHORIZED;
  readonly statusCode = 403;
  
  constructor(message: string = 'Unauthorized access') {
    super(message);
  }
}

// System errors
export class InternalServerError extends InfrastructureError {
  readonly code = ERROR_CODES.INTERNAL_ERROR;
  readonly statusCode = 500;
  
  constructor(message: string = 'Internal server error', cause?: Error) {
    super(message, cause);
  }
}

// Error factory functions
export const createValidationError = (message: string, field?: string): ValidationError => {
  return new ValidationError(message, field);
};

export const createBusinessRuleError = (message: string, rule?: string): BusinessRuleViolationError => {
  return new BusinessRuleViolationError(message, rule);
};

export const createDatabaseError = (message: string, cause?: Error): DatabaseError => {
  return new DatabaseError(message, cause);
};

export const createExternalServiceError = (service: string, message: string, cause?: Error): ExternalServiceError => {
  return new ExternalServiceError(service, message, cause);
};