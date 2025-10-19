import { NextRequest } from 'next/server'
import { prisma } from './prisma'

export interface AuditLogData {
  userId?: string
  action: string
  resource: string
  resourceId?: string
  oldData?: any
  newData?: any
  ipAddress?: string
  userAgent?: string
  metadata?: Record<string, any>
}

export class AuditLogger {
  /**
   * Log an audit event
   */
  static async log(data: AuditLogData): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          userId: data.userId || null,
          action: data.action,
          resource: data.resource,
          resourceId: data.resourceId || null,
          oldData: data.oldData || null,
          newData: data.newData || null,
          ipAddress: data.ipAddress || null,
          userAgent: data.userAgent || null,
          createdAt: new Date()
        }
      })
    } catch (error) {
      // Don't throw errors for audit logging failures
      // Log to console for debugging
      console.error('Audit logging failed:', error)
    }
  }

  /**
   * Log user authentication events
   */
  static async logAuth(
    action: 'LOGIN' | 'LOGOUT' | 'LOGIN_FAILED' | 'REGISTER' | 'PASSWORD_RESET',
    userId?: string,
    request?: NextRequest,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.log({
      userId,
      action,
      resource: 'USER_AUTH',
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined,
      metadata
    })
  }

  /**
   * Log investment-related events
   */
  static async logInvestment(
    action: 'CREATE' | 'UPDATE' | 'APPROVE' | 'REJECT' | 'DEPOSIT' | 'CANCEL',
    investmentId: string,
    userId?: string,
    oldData?: any,
    newData?: any,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `INVESTMENT_${action}`,
      resource: 'INVESTMENT',
      resourceId: investmentId,
      oldData,
      newData,
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log member-related events
   */
  static async logMember(
    action: 'CREATE' | 'UPDATE' | 'ACTIVATE' | 'DEACTIVATE' | 'SUSPEND',
    memberId: string,
    userId?: string,
    oldData?: any,
    newData?: any,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `MEMBER_${action}`,
      resource: 'MEMBER',
      resourceId: memberId,
      oldData,
      newData,
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log financial events
   */
  static async logFinancial(
    action: 'DIVIDEND_CALCULATE' | 'DIVIDEND_PROCESS' | 'PAYMENT_CREATE' | 'PAYMENT_COMPLETE' | 'PAYMENT_FAIL',
    resourceId: string,
    userId?: string,
    amount?: number,
    metadata?: Record<string, any>,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `FINANCIAL_${action}`,
      resource: 'FINANCIAL',
      resourceId,
      newData: amount ? { amount } : undefined,
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined,
      metadata
    })
  }

  /**
   * Log document events
   */
  static async logDocument(
    action: 'GENERATE' | 'DOWNLOAD' | 'SIGN' | 'DELETE',
    documentId: string,
    userId?: string,
    documentType?: string,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `DOCUMENT_${action}`,
      resource: 'DOCUMENT',
      resourceId: documentId,
      metadata: documentType ? { documentType } : undefined,
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log admin actions
   */
  static async logAdmin(
    action: string,
    resource: string,
    resourceId?: string,
    userId?: string,
    oldData?: any,
    newData?: any,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `ADMIN_${action}`,
      resource: `ADMIN_${resource}`,
      resourceId,
      oldData,
      newData,
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log security events
   */
  static async logSecurity(
    action: 'RATE_LIMIT_EXCEEDED' | 'SUSPICIOUS_ACTIVITY' | 'UNAUTHORIZED_ACCESS' | 'DATA_BREACH_DETECTED',
    userId?: string,
    metadata?: Record<string, any>,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `SECURITY_${action}`,
      resource: 'SECURITY',
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined,
      metadata
    })
  }

  /**
   * Log data access events (for compliance)
   */
  static async logDataAccess(
    action: 'READ' | 'export' | 'delete',
    dataType: string,
    userId?: string,
    affectedRecords?: number,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `DATA_${action.toUpperCase()}`,
      resource: 'DATA_ACCESS',
      metadata: {
        dataType,
        affectedRecords
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Get client IP address from request
   */
  private static getClientIP(request?: NextRequest): string | undefined {
    if (!request) return undefined

    // Try to get real IP from headers (for production with proxy)
    const forwarded = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')
    
    if (forwarded) {
      return forwarded.split(',')[0].trim()
    }
    
    if (realIp) {
      return realIp
    }

    // Fallback to connection IP
    return request.ip || undefined
  }

  /**
   * Query audit logs with filters
   */
  static async queryLogs(filters: {
    userId?: string
    action?: string
    resource?: string
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
  }) {
    const where: any = {}

    if (filters.userId) where.userId = filters.userId
    if (filters.action) where.action = { contains: filters.action }
    if (filters.resource) where.resource = { contains: filters.resource }
    
    if (filters.startDate || filters.endDate) {
      where.createdAt = {}
      if (filters.startDate) where.createdAt.gte = filters.startDate
      if (filters.endDate) where.createdAt.lte = filters.endDate
    }

    return await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 100,
      skip: filters.offset || 0
    })
  }

  /**
   * Get audit statistics
   */
  static async getStats(startDate?: Date, endDate?: Date) {
    const where: any = {}
    
    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) where.createdAt.gte = startDate
      if (endDate) where.createdAt.lte = endDate
    }

    const [
      totalLogs,
      authEvents,
      investmentEvents,
      financialEvents,
      securityEvents
    ] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.count({ where: { ...where, action: { contains: 'AUTH' } } }),
      prisma.auditLog.count({ where: { ...where, action: { contains: 'INVESTMENT' } } }),
      prisma.auditLog.count({ where: { ...where, action: { contains: 'FINANCIAL' } } }),
      prisma.auditLog.count({ where: { ...where, action: { contains: 'SECURITY' } } })
    ])

    return {
      totalLogs,
      authEvents,
      investmentEvents,
      financialEvents,
      securityEvents
    }
  }
}/**
 
* Enhanced security audit logging
 */
export class SecurityAuditLogger extends AuditLogger {
  /**
   * Log brute force attempts
   */
  static async logBruteForce(
    identifier: string,
    attemptCount: number,
    isBlocked: boolean,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      action: 'SECURITY_BRUTE_FORCE_ATTEMPT',
      resource: 'SECURITY',
      metadata: {
        identifier,
        attemptCount,
        isBlocked,
        severity: isBlocked ? 'HIGH' : 'MEDIUM'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log XSS attempts
   */
  static async logXSSAttempt(
    field: string,
    value: string,
    userId?: string,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: 'SECURITY_XSS_ATTEMPT',
      resource: 'SECURITY',
      metadata: {
        field,
        value: value.substring(0, 100), // Truncate for storage
        severity: 'HIGH'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log SQL injection attempts
   */
  static async logSQLInjection(
    field: string,
    value: string,
    userId?: string,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: 'SECURITY_SQL_INJECTION_ATTEMPT',
      resource: 'SECURITY',
      metadata: {
        field,
        value: value.substring(0, 100),
        severity: 'CRITICAL'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log CSRF token violations
   */
  static async logCSRFViolation(
    sessionId?: string,
    hasToken?: boolean,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      action: 'SECURITY_CSRF_VIOLATION',
      resource: 'SECURITY',
      metadata: {
        sessionId,
        hasToken,
        severity: 'HIGH'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log session anomalies
   */
  static async logSessionAnomaly(
    type: 'IP_CHANGE' | 'CONCURRENT_SESSIONS' | 'EXPIRED_SESSION',
    userId: string,
    metadata?: Record<string, any>,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: `SECURITY_SESSION_${type}`,
      resource: 'SECURITY',
      metadata: {
        ...metadata,
        severity: 'MEDIUM'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log privilege escalation attempts
   */
  static async logPrivilegeEscalation(
    userId: string,
    attemptedAction: string,
    currentRole: string,
    requiredRole: string,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: 'SECURITY_PRIVILEGE_ESCALATION',
      resource: 'SECURITY',
      metadata: {
        attemptedAction,
        currentRole,
        requiredRole,
        severity: 'HIGH'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Log data exfiltration attempts
   */
  static async logDataExfiltration(
    userId: string,
    dataType: string,
    recordCount: number,
    isAuthorized: boolean,
    request?: NextRequest
  ): Promise<void> {
    await this.log({
      userId,
      action: 'SECURITY_DATA_EXFILTRATION',
      resource: 'SECURITY',
      metadata: {
        dataType,
        recordCount,
        isAuthorized,
        severity: isAuthorized ? 'LOW' : 'CRITICAL'
      },
      ipAddress: this.getClientIP(request),
      userAgent: request?.headers.get('user-agent') || undefined
    })
  }

  /**
   * Get security metrics for dashboard
   */
  static async getSecurityMetrics(timeframe: 'hour' | 'day' | 'week' | 'month' = 'day') {
    const now = new Date()
    let startDate: Date

    switch (timeframe) {
      case 'hour':
        startDate = new Date(now.getTime() - 60 * 60 * 1000)
        break
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        break
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
    }

    const where = {
      createdAt: { gte: startDate },
      action: { contains: 'SECURITY_' }
    }

    const [
      totalSecurityEvents,
      bruteForceAttempts,
      xssAttempts,
      sqlInjectionAttempts,
      csrfViolations,
      sessionAnomalies
    ] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.count({ where: { ...where, action: 'SECURITY_BRUTE_FORCE_ATTEMPT' } }),
      prisma.auditLog.count({ where: { ...where, action: 'SECURITY_XSS_ATTEMPT' } }),
      prisma.auditLog.count({ where: { ...where, action: 'SECURITY_SQL_INJECTION_ATTEMPT' } }),
      prisma.auditLog.count({ where: { ...where, action: 'SECURITY_CSRF_VIOLATION' } }),
      prisma.auditLog.count({ where: { ...where, action: { contains: 'SECURITY_SESSION_' } } })
    ])

    return {
      timeframe,
      totalSecurityEvents,
      bruteForceAttempts,
      xssAttempts,
      sqlInjectionAttempts,
      csrfViolations,
      sessionAnomalies,
      riskLevel: this.calculateRiskLevel({
        totalSecurityEvents,
        bruteForceAttempts,
        xssAttempts,
        sqlInjectionAttempts,
        csrfViolations
      })
    }
  }

  /**
   * Calculate overall risk level based on security events
   */
  private static calculateRiskLevel(metrics: {
    totalSecurityEvents: number
    bruteForceAttempts: number
    xssAttempts: number
    sqlInjectionAttempts: number
    csrfViolations: number
  }): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    const { totalSecurityEvents, bruteForceAttempts, xssAttempts, sqlInjectionAttempts, csrfViolations } = metrics

    // Critical: SQL injection or high volume attacks
    if (sqlInjectionAttempts > 0 || totalSecurityEvents > 100) {
      return 'CRITICAL'
    }

    // High: Multiple attack types or significant brute force
    if ((xssAttempts > 0 && bruteForceAttempts > 0) || bruteForceAttempts > 20 || csrfViolations > 10) {
      return 'HIGH'
    }

    // Medium: Some security events
    if (totalSecurityEvents > 10 || bruteForceAttempts > 5) {
      return 'MEDIUM'
    }

    return 'LOW'
  }
}

// Convenience function for security logging
export const auditSecurity = SecurityAuditLogger