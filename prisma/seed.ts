import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create sample users and members
  const hashedPassword = await bcrypt.hash('password123', 10)

  const user1 = await prisma.user.create({
    data: {
      email: 'member1@example.com',
      passwordHash: hashedPassword,
      phoneNumber: '010-1234-5678',
      isVerified: true,
      member: {
        create: {
          memberNumber: 'M2024001',
          name: '김태양',
          residentNumberEncrypted: 'encrypted_resident_number_1',
          address: {
            street: '서울특별시 강남구 테헤란로 123',
            city: '서울특별시',
            zipCode: '06142',
            detail: '101동 1001호'
          },
          bankAccount: {
            bankCode: '004',
            accountNumber: '123-456-789012',
            accountHolder: '김태양'
          },
          joinDate: new Date('2024-01-15'),
        }
      }
    },
    include: {
      member: true
    }
  })

  const user2 = await prisma.user.create({
    data: {
      email: 'member2@example.com',
      passwordHash: hashedPassword,
      phoneNumber: '010-2345-6789',
      isVerified: true,
      member: {
        create: {
          memberNumber: 'M2024002',
          name: '이에너지',
          residentNumberEncrypted: 'encrypted_resident_number_2',
          address: {
            street: '부산광역시 해운대구 센텀중앙로 456',
            city: '부산광역시',
            zipCode: '48058',
            detail: '202동 2002호'
          },
          bankAccount: {
            bankCode: '011',
            accountNumber: '987-654-321098',
            accountHolder: '이에너지'
          },
          joinDate: new Date('2024-02-01'),
        }
      }
    },
    include: {
      member: true
    }
  })

  // Create sample projects
  const project1 = await prisma.project.create({
    data: {
      name: '안산 태양광 발전소 1호기',
      description: '안산시 단원구에 위치한 100kW 규모의 태양광 발전소입니다. 20년간 안정적인 수익을 제공합니다.',
      location: '경기도 안산시 단원구',
      address: {
        street: '경기도 안산시 단원구 원시동 123-45',
        city: '안산시',
        zipCode: '15588',
        coordinates: {
          lat: 37.3219,
          lng: 126.8309
        }
      },
      capacityKw: 100.00,
      targetAmount: 500000000, // 5억원
      currentAmount: 350000000, // 3.5억원 (70% 달성)
      expectedReturnRate: 6.5,
      investmentPeriodMonths: 240, // 20년
      status: 'RECRUITING',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2044-02-28'),
      images: [
        '/images/projects/ansan-1-main.jpg',
        '/images/projects/ansan-1-aerial.jpg',
        '/images/projects/ansan-1-panels.jpg'
      ],
      documents: [
        '/documents/projects/ansan-1-feasibility.pdf',
        '/documents/projects/ansan-1-environmental.pdf'
      ]
    }
  })

  const project2 = await prisma.project.create({
    data: {
      name: '제주 해안 태양광 발전소',
      description: '제주도 서귀포시 해안가에 위치한 200kW 규모의 대형 태양광 발전소입니다.',
      location: '제주특별자치도 서귀포시',
      address: {
        street: '제주특별자치도 서귀포시 안덕면 화순리 567-89',
        city: '서귀포시',
        zipCode: '63522',
        coordinates: {
          lat: 33.2394,
          lng: 126.3570
        }
      },
      capacityKw: 200.00,
      targetAmount: 1000000000, // 10억원
      currentAmount: 800000000, // 8억원 (80% 달성)
      expectedReturnRate: 7.2,
      investmentPeriodMonths: 240,
      status: 'RECRUITING',
      startDate: new Date('2024-04-01'),
      endDate: new Date('2044-03-31'),
      images: [
        '/images/projects/jeju-1-main.jpg',
        '/images/projects/jeju-1-ocean-view.jpg'
      ]
    }
  })

  const project3 = await prisma.project.create({
    data: {
      name: '대구 산업단지 태양광 발전소',
      description: '대구광역시 달서구 산업단지 내 150kW 규모의 태양광 발전소입니다.',
      location: '대구광역시 달서구',
      address: {
        street: '대구광역시 달서구 성서공단로 789',
        city: '대구광역시',
        zipCode: '42710',
        coordinates: {
          lat: 35.8294,
          lng: 128.5655
        }
      },
      capacityKw: 150.00,
      targetAmount: 750000000, // 7.5억원
      currentAmount: 750000000, // 100% 달성
      expectedReturnRate: 6.8,
      investmentPeriodMonths: 240,
      status: 'FUNDING_COMPLETE',
      startDate: new Date('2024-02-01'),
      endDate: new Date('2044-01-31'),
      constructionStartDate: new Date('2024-03-15'),
      operationStartDate: new Date('2024-06-01')
    }
  })

  // Create sample investments
  const investment1 = await prisma.investment.create({
    data: {
      memberId: user1.member!.id,
      projectId: project1.id,
      fixedContribution: 100000,
      memberLoan: 50000000, // 5천만원
      totalAmount: 50100000,
      expectedMonthlyReturn: 270000, // 월 27만원
      investmentDate: new Date('2024-02-15'),
      status: 'ACTIVE',
      applicationData: {
        agreementDate: '2024-02-15',
        signatureHash: 'signature_hash_1'
      },
      approvedAt: new Date('2024-02-16'),
      approvedBy: 'admin'
    }
  })

  const investment2 = await prisma.investment.create({
    data: {
      memberId: user2.member!.id,
      projectId: project2.id,
      fixedContribution: 100000,
      memberLoan: 30000000, // 3천만원
      totalAmount: 30100000,
      expectedMonthlyReturn: 180000, // 월 18만원
      investmentDate: new Date('2024-02-20'),
      status: 'ACTIVE',
      applicationData: {
        agreementDate: '2024-02-20',
        signatureHash: 'signature_hash_2'
      },
      approvedAt: new Date('2024-02-21'),
      approvedBy: 'admin'
    }
  })

  // Create sample dividend payments
  await prisma.dividendPayment.createMany({
    data: [
      {
        investmentId: investment1.id,
        memberId: user1.member!.id,
        amount: 270000,
        paymentDate: new Date('2024-03-25'),
        bankTransactionId: 'TXN_202403_001',
        status: 'COMPLETED'
      },
      {
        investmentId: investment1.id,
        memberId: user1.member!.id,
        amount: 270000,
        paymentDate: new Date('2024-04-25'),
        bankTransactionId: 'TXN_202404_001',
        status: 'COMPLETED'
      },
      {
        investmentId: investment2.id,
        memberId: user2.member!.id,
        amount: 180000,
        paymentDate: new Date('2024-03-25'),
        bankTransactionId: 'TXN_202403_002',
        status: 'COMPLETED'
      }
    ]
  })

  // Create sample documents
  await prisma.document.createMany({
    data: [
      {
        memberId: user1.member!.id,
        investmentId: investment1.id,
        documentType: 'MEMBER_CERTIFICATE',
        title: '조합원증',
        filePath: '/documents/certificates/member_cert_001.pdf',
        fileSize: 1024000,
        mimeType: 'application/pdf',
        isSigned: true,
        signedAt: new Date('2024-02-16')
      },
      {
        memberId: user1.member!.id,
        investmentId: investment1.id,
        documentType: 'CONTRIBUTION_CERTIFICATE',
        title: '출자증서',
        filePath: '/documents/certificates/contribution_cert_001.pdf',
        fileSize: 856000,
        mimeType: 'application/pdf',
        isSigned: true,
        signedAt: new Date('2024-02-16')
      }
    ]
  })

  // Create sample campaigns
  const campaign1 = await prisma.campaign.create({
    data: {
      name: '태양광 부지 발굴 캠페인',
      description: '새로운 태양광 발전소 부지를 발굴하여 재생에너지 확산에 기여해주세요.',
      type: 'SITE_DISCOVERY',
      targetGoal: 50, // 50개 부지 목표
      currentProgress: 12, // 현재 12개 발굴
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      status: 'ACTIVE',
      rewards: [
        {
          points: 1000,
          description: '부지 제보 시 1,000포인트',
          type: 'points'
        },
        {
          points: 5000,
          description: '실제 개발 확정 시 5,000포인트',
          type: 'points'
        }
      ]
    }
  })

  // Create sample voting
  const voting1 = await prisma.voting.create({
    data: {
      title: '2024년 정기총회 안건 승인',
      description: '2024년 정기총회에서 논의할 주요 안건들에 대한 승인을 요청합니다.',
      options: [
        {
          id: 'approve',
          text: '승인',
          description: '모든 안건을 승인합니다.'
        },
        {
          id: 'reject',
          text: '반대',
          description: '안건에 반대합니다.'
        },
        {
          id: 'abstain',
          text: '기권',
          description: '투표를 기권합니다.'
        }
      ],
      startDate: new Date('2024-03-01'),
      endDate: new Date('2024-03-15'),
      status: 'COMPLETED',
      results: {
        totalVotes: 2,
        results: [
          { optionId: 'approve', votes: 2, percentage: 100 },
          { optionId: 'reject', votes: 0, percentage: 0 },
          { optionId: 'abstain', votes: 0, percentage: 0 }
        ]
      },
      createdBy: 'admin'
    }
  })

  // Create sample votes
  await prisma.vote.createMany({
    data: [
      {
        votingId: voting1.id,
        memberId: user1.member!.id,
        choice: 'approve',
        votedAt: new Date('2024-03-02')
      },
      {
        votingId: voting1.id,
        memberId: user2.member!.id,
        choice: 'approve',
        votedAt: new Date('2024-03-03')
      }
    ]
  })

  console.log('✅ Database seeding completed!')
  console.log(`Created:`)
  console.log(`- 2 users with members`)
  console.log(`- 3 projects`)
  console.log(`- 2 investments`)
  console.log(`- 3 dividend payments`)
  console.log(`- 2 documents`)
  console.log(`- 1 campaign`)
  console.log(`- 1 voting with 2 votes`)
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })