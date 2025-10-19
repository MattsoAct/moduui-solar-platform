import { PrismaClient } from '@prisma/client'
import { UserId } from '../../domain/value-objects/UserId'
import { SessionToken } from '../../domain/value-objects/SessionToken'
import { SessionRepository } from '../../application/interfaces/auth-repositories'

export class PrismaSessionRepository implements SessionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  public async create(userId: UserId, token: SessionToken, expiresAt: Date): Promise<void> {
    await this.prisma.userSession.create({
      data: {
        userId: userId.getValue(),
        token: token.getValue(),
        expiresAt
      }
    })
  }

  public async findByToken(token: SessionToken): Promise<{ userId: UserId; expiresAt: Date } | null> {
    const session = await this.prisma.userSession.findUnique({
      where: { token: token.getValue() }
    })

    if (!session) return null

    return {
      userId: UserId.fromString(session.userId),
      expiresAt: session.expiresAt
    }
  }

  public async deleteByToken(token: SessionToken): Promise<void> {
    try {
      await this.prisma.userSession.delete({
        where: { token: token.getValue() }
      })
    } catch (error) {
      // 세션이 존재하지 않는 경우 무시
      console.warn('Session not found for deletion:', token.getValue())
    }
  }

  public async deleteExpiredSessions(): Promise<void> {
    await this.prisma.userSession.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    })
  }
}