/**
 * Domain service interfaces
 * These interfaces define contracts for domain services that encapsulate business logic
 * that doesn't naturally fit within a single entity
 */

import { UserId, ProjectId, InvestmentId } from '@/shared/types/domain';
import { Result } from '@/shared/types/common';

// Forward declarations
export interface User {}
export interface Investment {}
export interface Project {}

// Domain service interfaces
export interface InvestmentDomainService {
  /**
   * Validates if a user can make an investment in a specific project
   */
  canUserInvestInProject(user: User, project: Project, amount: number): Result<boolean>;
  
  /**
   * Calculates the expected return for an investment
   */
  calculateExpectedReturn(investment: Investment, period: number): Result<number>;
  
  /**
   * Validates investment limits and business rules
   */
  validateInvestmentRules(userId: UserId, amount: number, investmentType: string): Result<boolean>;
}

export interface DividendDomainService {
  /**
   * Calculates dividend amount for a specific investment
   */
  calculateDividend(investment: Investment, totalProfit: number, totalInvestment: number): Result<number>;
  
  /**
   * Validates dividend distribution rules
   */
  validateDividendDistribution(projectId: ProjectId, period: string): Result<boolean>;
}

export interface UserDomainService {
  /**
   * Validates if user meets verification requirements
   */
  validateUserVerification(user: User): Result<boolean>;
  
  /**
   * Checks if user can perform specific actions based on their status
   */
  canUserPerformAction(user: User, action: string): Result<boolean>;
}

export interface ProjectDomainService {
  /**
   * Validates if project is available for investment
   */
  isProjectAvailableForInvestment(project: Project): Result<boolean>;
  
  /**
   * Calculates project funding progress
   */
  calculateFundingProgress(project: Project): Result<number>;
  
  /**
   * Validates project business rules
   */
  validateProjectRules(project: Project): Result<boolean>;
}