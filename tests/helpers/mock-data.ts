import { faker } from '@faker-js/faker'

// Set locale to Korean for more realistic test data
faker.locale = 'ko'

export const generateMockUser = (overrides = {}) => ({
  id: faker.datatype.uuid(),
  email: faker.internet.email(),
  phoneNumber: `010-${faker.datatype.number({ min: 1000, max: 9999 })}-${faker.datatype.number({ min: 1000, max: 9999 })}`,
  isVerified: faker.datatype.boolean(),
  isActive: true,
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  ...overrides
})

export const generateMockMember = (overrides = {}) => ({
  id: faker.datatype.uuid(),
  userId: faker.datatype.uuid(),
  memberNumber: `M${faker.date.recent().getFullYear()}${faker.datatype.number({ min: 10000, max: 99999 })}`,
  name: faker.name.fullName(),
  residentNumberEncrypted: faker.datatype.string(32),
  address: {
    street: faker.address.streetAddress(),
    city: faker.address.city(),
    zipCode: faker.address.zipCode()
  },
  bankAccount: {
    bankCode: faker.helpers.arrayElement(['004', '011', '020', '088']),
    accountNumber: faker.datatype.number({ min: 100000000000, max: 999999999999 }).toString(),
    accountHolder: faker.name.fullName()
  },
  memberGrade: faker.helpers.arrayElement(['REGULAR', 'VIP', 'PREMIUM']),
  joinDate: faker.date.past(),
  status: faker.helpers.arrayElement(['ACTIVE', 'INACTIVE', 'PENDING']),
  referrerId: faker.datatype.boolean() ? faker.datatype.uuid() : null,
  referralCode: faker.datatype.string(8).toUpperCase(),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  ...overrides
})

export const generateMockProject = (overrides = {}) => {
  const targetAmount = faker.datatype.number({ min: 500000000, max: 5000000000 })
  const currentAmount = faker.datatype.number({ min: 0, max: targetAmount })
  
  return {
    id: faker.datatype.uuid(),
    name: `${faker.address.city()} 태양광 발전소 ${faker.helpers.arrayElement(['A', 'B', 'C'])}`,
    description: `${faker.address.state()} ${faker.address.city()}에 위치한 ${faker.datatype.number({ min: 500, max: 2000 })}kW 규모의 태양광 발전소입니다.`,
    location: `${faker.address.state()} ${faker.address.city()}`,
    capacity: faker.datatype.number({ min: 500, max: 2000 }),
    targetAmount,
    currentAmount,
    expectedReturn: faker.datatype.float({ min: 0.04, max: 0.08, precision: 0.001 }),
    status: faker.helpers.arrayElement(['RECRUITING', 'FUNDED', 'OPERATING', 'COMPLETED']),
    startDate: faker.date.future(),
    endDate: faker.date.future(),
    images: Array.from({ length: faker.datatype.number({ min: 1, max: 5 }) }, () => 
      faker.image.business(800, 600, true)
    ),
    documents: Array.from({ length: faker.datatype.number({ min: 1, max: 3 }) }, () => 
      `document_${faker.datatype.uuid()}.pdf`
    ),
    minInvestment: faker.datatype.number({ min: 500000, max: 2000000 }),
    maxInvestment: faker.datatype.number({ min: 10000000, max: 100000000 }),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    ...overrides
  }
}

export const generateMockInvestment = (overrides = {}) => {
  const contributionAmount = faker.datatype.number({ min: 1000000, max: 20000000 })
  const loanAmount = faker.datatype.number({ min: 0, max: 30000000 })
  
  return {
    id: faker.datatype.uuid(),
    memberId: faker.datatype.uuid(),
    projectId: faker.datatype.uuid(),
    contributionAmount,
    loanAmount,
    totalAmount: contributionAmount + loanAmount,
    status: faker.helpers.arrayElement(['PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED']),
    investmentDate: faker.date.past(),
    approvalDate: faker.date.recent(),
    createdAt: faker.date.past(),
    updatedAt: faker.date.recent(),
    ...overrides
  }
}

export const generateMockDividend = (overrides = {}) => ({
  id: faker.datatype.uuid(),
  investmentId: faker.datatype.uuid(),
  amount: faker.datatype.number({ min: 50000, max: 500000 }),
  paymentDate: faker.date.past(),
  status: faker.helpers.arrayElement(['PENDING', 'PAID', 'FAILED']),
  period: {
    start: faker.date.past(),
    end: faker.date.recent()
  },
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  ...overrides
})

export const generateMockVirtualAccount = (overrides = {}) => ({
  id: faker.datatype.uuid(),
  investmentId: faker.datatype.uuid(),
  accountNumber: faker.datatype.number({ min: 1000000000000000, max: 9999999999999999 }).toString(),
  bankCode: faker.helpers.arrayElement(['004', '011', '020', '088']),
  bankName: faker.helpers.arrayElement(['KB국민은행', '신한은행', '우리은행', '신한은행']),
  accountHolder: faker.name.fullName(),
  amount: faker.datatype.number({ min: 1000000, max: 50000000 }),
  expiryDate: faker.date.future(),
  status: faker.helpers.arrayElement(['ACTIVE', 'EXPIRED', 'USED']),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  ...overrides
})

export const generateMockDocument = (overrides = {}) => ({
  id: faker.datatype.uuid(),
  memberId: faker.datatype.uuid(),
  type: faker.helpers.arrayElement(['CERTIFICATE', 'CONTRACT', 'STATEMENT']),
  title: faker.lorem.sentence(),
  filename: `${faker.datatype.uuid()}.pdf`,
  fileSize: faker.datatype.number({ min: 100000, max: 5000000 }),
  mimeType: 'application/pdf',
  downloadUrl: faker.internet.url(),
  issuedDate: faker.date.past(),
  expiryDate: faker.date.future(),
  status: faker.helpers.arrayElement(['ACTIVE', 'EXPIRED', 'REVOKED']),
  createdAt: faker.date.past(),
  updatedAt: faker.date.recent(),
  ...overrides
})

// Generate bulk test data
export const generateMockUsers = (count: number) => 
  Array.from({ length: count }, () => generateMockUser())

export const generateMockMembers = (count: number) => 
  Array.from({ length: count }, () => generateMockMember())

export const generateMockProjects = (count: number) => 
  Array.from({ length: count }, () => generateMockProject())

export const generateMockInvestments = (count: number) => 
  Array.from({ length: count }, () => generateMockInvestment())

export const generateMockDividends = (count: number) => 
  Array.from({ length: count }, () => generateMockDividend())

// Realistic Korean test data
export const koreanTestData = {
  names: ['김철수', '이영희', '박민수', '최지영', '정태현', '한소영', '임동현', '송미경'],
  cities: ['서울시', '부산시', '대구시', '인천시', '광주시', '대전시', '울산시', '세종시'],
  districts: ['강남구', '서초구', '송파구', '강동구', '마포구', '용산구', '중구', '종로구'],
  banks: [
    { code: '004', name: 'KB국민은행' },
    { code: '011', name: '신한은행' },
    { code: '020', name: '우리은행' },
    { code: '088', name: '신한은행' },
    { code: '081', name: 'KEB하나은행' },
    { code: '027', name: '씨티은행' }
  ],
  projectTypes: ['태양광', '풍력', '수력', '지열'],
  projectLocations: [
    '경기도 안산시',
    '충남 천안시',
    '전남 영광군',
    '경북 구미시',
    '강원도 원주시',
    '제주도 서귀포시'
  ]
}

export const createRealisticMockData = () => ({
  user: generateMockUser({
    email: 'test@example.com',
    phoneNumber: '010-1234-5678'
  }),
  member: generateMockMember({
    name: faker.helpers.arrayElement(koreanTestData.names),
    address: {
      street: `${faker.helpers.arrayElement(koreanTestData.cities)} ${faker.helpers.arrayElement(koreanTestData.districts)} ${faker.address.streetAddress()}`,
      city: faker.helpers.arrayElement(koreanTestData.cities),
      zipCode: faker.address.zipCode()
    }
  }),
  project: generateMockProject({
    name: `${faker.helpers.arrayElement(koreanTestData.projectLocations)} ${faker.helpers.arrayElement(koreanTestData.projectTypes)} 발전소`,
    location: faker.helpers.arrayElement(koreanTestData.projectLocations)
  })
})