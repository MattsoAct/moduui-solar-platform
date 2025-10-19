import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { AuditLogger } from '@/lib/auditLogger'
import { createSecureResponse } from '@/lib/securityHeaders'
import { decryptResidentNumber, decryptBankAccount } from '@/lib/encryption'

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (!token) {
      return createSecureResponse(
        JSON.stringify({ error: '인증 토큰이 필요합니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return createSecureResponse(
        JSON.stringify({ error: '유효하지 않은 토큰입니다' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 사용자의 모든 데이터 수집
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        member: {
          include: {
            investments: {
              include: {
                project: true,
                dividendPayments: true,
                documents: true
              }
            },
            documents: true,
            votes: {
              include: {
                voting: true
              }
            },
            campaignActivities: {
              include: {
                campaign: true
              }
            }
          }
        },
        sessions: true,
        verificationCodes: true
      }
    })

    if (!user) {
      return createSecureResponse(
        JSON.stringify({ error: '사용자를 찾을 수 없습니다' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // 개인정보 복호화 (필요한 경우)
    const decryptedData: any = {}
    if (user.member) {
      try {
        decryptedData.residentNumber = decryptResidentNumber(user.member.residentNumberEncrypted)
        if (user.member.bankAccount) {
          decryptedData.bankAccount = decryptBankAccount(JSON.stringify(user.member.bankAccount))
        }
      } catch (error) {
        console.error('Decryption error during data export:', error)
        // Continue without decrypted data
      }
    }

    // 데이터 구조화
    const exportData = {
      exportDate: new Date().toISOString(),
      user: {
        id: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      member: user.member ? {
        id: user.member.id,
        memberNumber: user.member.memberNumber,
        name: user.member.name,
        residentNumber: decryptedData.residentNumber || '[ENCRYPTED]',
        address: user.member.address,
        bankAccount: decryptedData.bankAccount || '[ENCRYPTED]',
        memberGrade: user.member.memberGrade,
        joinDate: user.member.joinDate,
        status: user.member.status,
        createdAt: user.member.createdAt,
        updatedAt: user.member.updatedAt
      } : null,
      investments: user.member?.investments.map(investment => ({
        id: investment.id,
        projectName: investment.project.name,
        fixedContribution: investment.fixedContribution,
        memberLoan: investment.memberLoan,
        totalAmount: investment.totalAmount,
        expectedMonthlyReturn: investment.expectedMonthlyReturn,
        investmentDate: investment.investmentDate,
        status: investment.status,
        createdAt: investment.createdAt,
        dividendPayments: investment.dividendPayments.map(payment => ({
          id: payment.id,
          period: payment.period,
          grossAmount: payment.grossAmount,
          taxAmount: payment.taxAmount,
          netAmount: payment.netAmount,
          paymentDate: payment.paymentDate,
          status: payment.status,
          createdAt: payment.createdAt
        }))
      })) || [],
      documents: user.member?.documents.map(doc => ({
        id: doc.id,
        documentType: doc.documentType,
        title: doc.title,
        fileSize: doc.fileSize,
        mimeType: doc.mimeType,
        isSigned: doc.isSigned,
        signedAt: doc.signedAt,
        downloadCount: doc.downloadCount,
        generatedAt: doc.generatedAt
      })) || [],
      votes: user.member?.votes.map(vote => ({
        id: vote.id,
        votingTitle: vote.voting.title,
        choice: vote.choice,
        votedAt: vote.votedAt
      })) || [],
      campaignActivities: user.member?.campaignActivities.map(activity => ({
        id: activity.id,
        campaignName: activity.campaign.name,
        type: activity.type,
        points: activity.points,
        status: activity.status,
        createdAt: activity.createdAt
      })) || [],
      sessions: user.sessions.map(session => ({
        id: session.id,
        expiresAt: session.expiresAt,
        createdAt: session.createdAt
      })),
      verificationCodes: user.verificationCodes.map(code => ({
        id: code.id,
        type: code.type,
        isUsed: code.isUsed,
        expiresAt: code.expiresAt,
        createdAt: code.createdAt
      }))
    }

    // 감사 로그 기록
    await AuditLogger.logDataAccess('export', 'USER_DATA', payload.userId, 1, request)

    // JSON 파일로 다운로드
    const fileName = `user-data-export-${user.id}-${new Date().toISOString().split('T')[0]}.json`
    
    return createSecureResponse(
      JSON.stringify(exportData, null, 2),
      {
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="${fileName}"`
        }
      }
    )

  } catch (error) {
    console.error('Data export error:', error)
    return createSecureResponse(
      JSON.stringify({ error: '데이터 내보내기 중 오류가 발생했습니다' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}