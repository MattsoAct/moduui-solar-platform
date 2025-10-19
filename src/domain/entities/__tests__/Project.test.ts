/**
 * Project Entity Unit Tests
 * Tests business logic and validation rules for Project domain entity
 */

import { Project } from '../Project';
import { ProjectId, Money, ProjectStatus } from '../../value-objects';

describe('Project Entity', () => {
  let validProjectId: ProjectId;
  let targetAmount: Money;
  let planningStatus: ProjectStatus;
  let fundraisingStatus: ProjectStatus;
  let constructionStatus: ProjectStatus;
  let operationalStatus: ProjectStatus;
  let completedStatus: ProjectStatus;

  beforeEach(() => {
    validProjectId = ProjectId.generate();
    targetAmount = new Money(10000000); // 10,000,000 KRW
    planningStatus = ProjectStatus.planning();
    fundraisingStatus = ProjectStatus.fundraising();
    constructionStatus = ProjectStatus.construction();
    operationalStatus = ProjectStatus.operational();
    completedStatus = ProjectStatus.completed();
  });

  describe('Factory Method', () => {
    it('should create project with all required properties', () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-12-31');

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000, // 1000 kW
        targetAmount,
        expectedReturnRate: 0.06,
        startDate,
        endDate
      });

      expect(project.getId()).toBe(validProjectId);
      expect(project.getName()).toBe('Solar Farm Project');
      expect(project.getDescription()).toBe('A large solar energy project');
      expect(project.getLocation()).toBe('Seoul, South Korea');
      expect(project.getCapacity()).toBe(1000);
      expect(project.getTargetAmount()).toBe(targetAmount);
      expect(project.getExpectedReturnRate()).toBe(0.06);
      expect(project.getStartDate()).toBe(startDate);
      expect(project.getEndDate()).toBe(endDate);
    });

    it('should create project with default values', () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-12-31');

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate,
        endDate
      });

      expect(project.getCurrentAmount().isZero()).toBe(true);
      expect(project.getStatus().isPlanning()).toBe(true);
    });

    it('should set creation and update timestamps', () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-12-31');
      const beforeCreation = new Date();

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate,
        endDate
      });

      const afterCreation = new Date();

      expect(project.getCreatedAt()).toBeInstanceOf(Date);
      expect(project.getUpdatedAt()).toBeInstanceOf(Date);
      expect(project.getCreatedAt().getTime()).toBeGreaterThanOrEqual(beforeCreation.getTime());
      expect(project.getCreatedAt().getTime()).toBeLessThanOrEqual(afterCreation.getTime());
    });
  });

  describe('Investment Acceptance', () => {
    it('should accept investments when in fundraising status', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.canAcceptInvestments()).toBe(true);
    });

    it('should not accept investments when in planning status', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: planningStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.canAcceptInvestments()).toBe(false);
    });

    it('should not accept investments when fully funded', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: targetAmount, // Fully funded
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.canAcceptInvestments()).toBe(false);
    });

    it('should not accept investments past end date', () => {
      const pastDate = new Date('2023-12-31'); // Past date

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2023-01-01'),
        endDate: pastDate
      });

      expect(project.canAcceptInvestments()).toBe(false);
    });

    it('should accept specific investment amount within remaining target', () => {
      const currentAmount = new Money(3000000); // 3,000,000 KRW
      const investmentAmount = new Money(2000000); // 2,000,000 KRW

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.canAcceptInvestment(investmentAmount)).toBe(true);
    });

    it('should not accept investment amount exceeding remaining target', () => {
      const currentAmount = new Money(9000000); // 9,000,000 KRW
      const investmentAmount = new Money(2000000); // 2,000,000 KRW (exceeds remaining 1,000,000)

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.canAcceptInvestment(investmentAmount)).toBe(false);
    });
  });

  describe('Investment Addition', () => {
    it('should add investment amount to current total', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const investmentAmount = new Money(2000000);
      project.addInvestment(investmentAmount);

      expect(project.getCurrentAmount().value).toBe(2000000);
    });

    it('should move to construction when target is reached', () => {
      const currentAmount = new Money(9000000); // 9,000,000 KRW
      const finalInvestment = new Money(1000000); // 1,000,000 KRW to reach target

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      project.addInvestment(finalInvestment);

      expect(project.getCurrentAmount().equals(targetAmount)).toBe(true);
      expect(project.getStatus().isConstruction()).toBe(true);
    });

    it('should throw error when adding invalid investment', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: planningStatus, // Cannot accept investments
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const investmentAmount = new Money(1000000);
      expect(() => project.addInvestment(investmentAmount)).toThrow('Project cannot accept this investment amount');
    });
  });

  describe('Funding Progress', () => {
    it('should calculate funding progress correctly', () => {
      const currentAmount = new Money(3000000); // 30% of 10,000,000

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.getFundingProgress()).toBe(30);
    });

    it('should return 100% when fully funded', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.getFundingProgress()).toBe(100);
    });

    it('should not exceed 100% even when overfunded', () => {
      const overfundedAmount = new Money(12000000); // 120% of target

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: overfundedAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project.getFundingProgress()).toBe(100);
    });

    it('should calculate remaining amount correctly', () => {
      const currentAmount = new Money(3000000);

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const remaining = project.getRemainingAmount();
      expect(remaining.value).toBe(7000000); // 10,000,000 - 3,000,000
    });

    it('should return zero remaining when fully funded', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const remaining = project.getRemainingAmount();
      expect(remaining.isZero()).toBe(true);
    });
  });

  describe('Status Transitions', () => {
    it('should start fundraising from planning status', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: planningStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      project.startFundraising();

      expect(project.getStatus().isFundraising()).toBe(true);
    });

    it('should throw error when starting fundraising from non-planning status', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(() => project.startFundraising()).toThrow('Project must be in planning status to start fundraising');
    });

    it('should move to construction when fully funded', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      project.moveToConstruction();

      expect(project.getStatus().isConstruction()).toBe(true);
    });

    it('should throw error when moving to construction without full funding', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: new Money(5000000), // Not fully funded
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(() => project.moveToConstruction()).toThrow('Project must be fully funded to move to construction');
    });

    it('should start operation from construction status', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: constructionStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      project.startOperation();

      expect(project.getStatus().isOperational()).toBe(true);
    });

    it('should complete from operational status', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: operationalStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      project.complete();

      expect(project.getStatus().isCompleted()).toBe(true);
      expect(project.getCompletedAt()).toBeInstanceOf(Date);
    });

    it('should cancel from any status except completed', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      project.cancel();

      expect(project.getStatus().isCancelled()).toBe(true);
    });

    it('should not allow cancellation of completed project', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: completedStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(() => project.cancel()).toThrow('Cannot cancel completed project');
    });
  });

  describe('Energy Generation Calculations', () => {
    it('should calculate expected annual energy generation', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000, // 1000 kW
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const expectedGeneration = project.calculateExpectedAnnualGeneration();
      // 1000 kW * 4.5 hours/day * 365 days = 1,642,500 kWh
      expect(expectedGeneration).toBe(1642500);
    });

    it('should calculate expected annual revenue', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000, // 1000 kW
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const smpPerKwh = 100; // 100 KRW per kWh
      const expectedRevenue = project.calculateExpectedAnnualRevenue(smpPerKwh);
      // 1,642,500 kWh * 100 KRW/kWh = 164,250,000 KRW
      expect(expectedRevenue.value).toBe(164250000);
    });
  });

  describe('Project Status Checks', () => {
    it('should identify active projects', () => {
      const operationalProject = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: operationalStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const constructionProject = Project.create({
        id: ProjectId.generate(),
        name: 'Solar Farm Project 2',
        description: 'Another solar energy project',
        location: 'Busan, South Korea',
        capacity: 500,
        targetAmount,
        status: constructionStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(operationalProject.isActive()).toBe(true);
      expect(constructionProject.isActive()).toBe(true);
    });

    it('should identify inactive projects', () => {
      const planningProject = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: planningStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(planningProject.isActive()).toBe(false);
    });

    it('should calculate project duration', () => {
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-31'); // 30 days

      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A large solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate,
        endDate
      });

      expect(project.getDurationInDays()).toBe(30);
    });
  });

  describe('Data Validation', () => {
    it('should validate correct project data', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project for renewable energy generation',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const validation = project.validate();
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should reject short project name', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'AB', // Too short
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const validation = project.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Project name must be at least 3 characters long');
    });

    it('should reject short description', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'Short', // Too short
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const validation = project.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Project description must be at least 10 characters long');
    });

    it('should reject zero capacity', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 0, // Invalid capacity
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const validation = project.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Project capacity must be greater than zero');
    });

    it('should reject invalid return rate', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.25, // Too high (25%)
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const validation = project.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Expected return rate must be between 0% and 20%');
    });

    it('should reject invalid date range', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-12-31'),
        endDate: new Date('2024-01-01') // End before start
      });

      const validation = project.validate();
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Start date must be before end date');
    });
  });

  describe('Summary and Reporting', () => {
    it('should provide project summary', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        currentAmount: new Money(3000000),
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const summary = project.getSummary();
      expect(summary.id).toBe(validProjectId.value);
      expect(summary.name).toBe('Solar Farm Project');
      expect(summary.location).toBe('Seoul, South Korea');
      expect(summary.capacity).toBe(1000);
      expect(summary.targetAmount).toBe(targetAmount.value);
      expect(summary.currentAmount).toBe(3000000);
      expect(summary.fundingProgress).toBe(30);
      expect(summary.status).toBe(fundraisingStatus.value);
      expect(summary.expectedReturnRate).toBe(0.06);
      expect(summary.durationInDays).toBeGreaterThan(0);
    });
  });

  describe('Equality and String Representation', () => {
    it('should be equal when IDs match', () => {
      const project1 = Project.create({
        id: validProjectId,
        name: 'Project 1',
        description: 'First project description',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const project2 = Project.create({
        id: validProjectId,
        name: 'Project 2', // Different name
        description: 'Second project description',
        location: 'Busan, South Korea', // Different location
        capacity: 500, // Different capacity
        targetAmount: new Money(5000000), // Different target
        expectedReturnRate: 0.08,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project1.equals(project2)).toBe(true);
    });

    it('should not be equal when IDs differ', () => {
      const project1 = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const project2 = Project.create({
        id: ProjectId.generate(),
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      expect(project1.equals(project2)).toBe(false);
    });

    it('should have meaningful string representation', () => {
      const project = Project.create({
        id: validProjectId,
        name: 'Solar Farm Project',
        description: 'A comprehensive solar energy project',
        location: 'Seoul, South Korea',
        capacity: 1000,
        targetAmount,
        status: fundraisingStatus,
        expectedReturnRate: 0.06,
        startDate: new Date('2024-01-01'),
        endDate: new Date('2024-12-31')
      });

      const stringRep = project.toString();
      expect(stringRep).toContain(validProjectId.value);
      expect(stringRep).toContain('Solar Farm Project');
      expect(stringRep).toContain(fundraisingStatus.value);
    });
  });
});