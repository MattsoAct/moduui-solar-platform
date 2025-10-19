import { PrismaClient } from '@prisma/client'
import { UserId } from '../../domain/value-objects/UserId'
import { MemberRepository } from '../../application/interfaces/auth-repositories'

export class PrismaMemberRepository implements MemberRepository {
  constructor(private readonly prisma: PrismaClient) {}

  public async findByUserId(userId: UserId): Promise<{
    id: string
    name: string
    memberNumber: string
    status: string
  } | null> {
    const member = await this.prisma.member.findUnique({
      where: { userId: userId.getValue() },
      select: {
        id: true,
        name: true,
        memberNumber: true,
        status: true
      }
    })

    return member
  }

  public async create(data: {
    userId: UserId
    memberNumber: string
    name: string
    residentNumberEncrypted: string
    address: string
    bankAccount: string
  }): Promise<{
    id: string
    memberNumber: string
    name: string
    joinDate: Date
    status: string
  }> {
    const member = await this.prisma.member.create({
      data: {
        userId: data.userId.getValue(),
        memberNumber: data.memberNumber,
        name: data.name,
        residentNumberEncrypted: data.residentNumberEncrypted,
        address: data.address,
        bankAccount: data.bankAccount,
        joinDate: new Date()
      },
      select: {
        id: true,
        memberNumber: true,
        name: true,
        joinDate: true,
        status: true
      }
    })

    return member
  }
}