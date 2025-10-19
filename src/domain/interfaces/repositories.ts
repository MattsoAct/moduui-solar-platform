/**
 * Domain repository interfaces
 * These interfaces define the contracts for data persistence without depending on specific implementations
 */

import { Repository } from '@/shared/types/common';
import { User } from '@/domain/entities/User';
import { Project } from '@/domain/entities/Project';
import { Investment } from '@/domain/entities/Investment';
import { 
  UserId, 
  ProjectId, 
  InvestmentId, 
  Email, 
  PhoneNumber,
  InvestmentStatus,
  ProjectStatus,
  InvestmentType
} from '@/domain/value-objects';

/**
 * User Repository Interface
 * Handles persistence operations for User entities
 */
export interface UserRepository extends Repository<User, UserId> {
  /**
   * Find user by email address
   */
  findByEmail(email: Email): Promise<User | null>;
  
  /**
   * Find user by phone number
   */
  findByPhoneNumber(phoneNumber: PhoneNumber): Promise<User | null>;
  
  /**
   * Find all verified users
   */
  findVerifiedUsers(): Promise<User[]>;
  
  /**
   * Find users by verification status
   */
  findByVerificationStatus(status: string): Promise<User[]>;
  
  /**
   * Check if email already exists
   */
  existsByEmail(email: Email): Promise<boolean>;
  
  /**
   * Check if phone number already exists
   */
  existsByPhoneNumber(phoneNumber: PhoneNumber): Promise<boolean>;
}

/**
 * Project Repository Interface
 * Handles persistence operations for Project entities
 */
export interface ProjectRepository extends Repository<Project, ProjectId> {
  /**
   * Find projects that can accept investments
   */
  findAvailableProjects(): Promise<Project[]>;
  
  /**
   * Find projects by status
   */
  findByStatus(status: ProjectStatus): Promise<Project[]>;
  
  /**
   * Find projects by location
   */
  findByLocation(location: string): Promise<Project[]>;
  
  /**
   * Find projects within capacity range
   */
  findByCapacityRange(minCapacity: number, maxCapacity: number): Promise<Project[]>;
  
  /**
   * Find active projects (operational or construction)
   */
  findActiveProjects(): Promise<Project[]>;
  
  /**
   * Find projects by funding progress range
   */
  findByFundingProgressRange(minProgress: number, maxProgress: number): Promise<Project[]>;
}

/**
 * Investment Repository Interface
 * Handles persistence operations for Investment entities
 */
export interface InvestmentRepository extends Repository<Investment, InvestmentId> {
  /**
   * Find investments by user ID
   */
  findByUserId(userId: UserId): Promise<Investment[]>;
  
  /**
   * Find investments by project ID
   */
  findByProjectId(projectId: ProjectId): Promise<Investment[]>;
  
  /**
   * Find investments by status
   */
  findByStatus(status: InvestmentStatus): Promise<Investment[]>;
  
  /**
   * Find investments by type
   */
  findByType(type: InvestmentType): Promise<Investment[]>;
  
  /**
   * Find pending investments that need processing
   */
  findPendingInvestments(): Promise<Investment[]>;
  
  /**
   * Find active investments eligible for dividends
   */
  findActiveInvestments(): Promise<Investment[]>;
  
  /**
   * Find investments by user and project
   */
  findByUserAndProject(userId: UserId, projectId: ProjectId): Promise<Investment[]>;
  
  /**
   * Find investments within date range
   */
  findByDateRange(startDate: Date, endDate: Date): Promise<Investment[]>;
  
  /**
   * Find investments by amount range
   */
  findByAmountRange(minAmount: number, maxAmount: number): Promise<Investment[]>;
  
  /**
   * Get total investment amount by user
   */
  getTotalInvestmentByUser(userId: UserId): Promise<number>;
  
  /**
   * Get total investment amount by project
   */
  getTotalInvestmentByProject(projectId: ProjectId): Promise<number>;
}