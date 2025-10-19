# 개발자 가이드

## 개요

이 문서는 citizen-solar-investment 프로젝트에서 Clean Architecture 패턴을 따라 개발할 때 준수해야 할 가이드라인과 컨벤션을 제공합니다.

## 목차

1. [프로젝트 구조 이해](#프로젝트-구조-이해)
2. [개발 워크플로우](#개발-워크플로우)
3. [코딩 컨벤션](#코딩-컨벤션)
4. [새로운 기능 추가 가이드](#새로운-기능-추가-가이드)
5. [테스트 작성 가이드](#테스트-작성-가이드)
6. [성능 최적화 가이드](#성능-최적화-가이드)
7. [디버깅 및 트러블슈팅](#디버깅-및-트러블슈팅)
8. [배포 가이드](#배포-가이드)

## 프로젝트 구조 이해

### Clean Architecture 레이어 구조

```
src/
├── domain/                 # 🔵 Domain Layer (가장 내부)
│   ├── entities/          # 도메인 엔티티
│   ├── value-objects/     # 값 객체
│   └── interfaces/        # 도메인 인터페이스
├── application/           # 🟢 Application Layer
│   ├── use-cases/         # 유스케이스 구현
│   ├── interfaces/        # 애플리케이션 인터페이스
│   └── dto/              # 데이터 전송 객체
├── infrastructure/        # 🟡 Infrastructure Layer
│   ├── controllers/       # API 컨트롤러
│   ├── repositories/      # 데이터 저장소 구현
│   ├── gateways/         # 외부 서비스 게이트웨이
│   ├── mappers/          # 데이터 매핑
│   ├── services/         # 인프라 서비스
│   └── middleware/       # 미들웨어
├── frameworks/           # 🔴 Frameworks Layer (가장 외부)
│   ├── web/             # Next.js 관련 코드
│   ├── database/        # Prisma 설정
│   └── external/        # 외부 라이브러리 설정
└── shared/              # 🔗 공통 유틸리티
    ├── types/           # 공통 타입
    ├── constants/       # 상수
    └── utils/           # 유틸리티 함수
```

### 레이어별 책임

#### 1. Domain Layer (`src/domain/`)
**책임**: 핵심 비즈니스 로직과 규칙
**의존성**: 없음 (가장 독립적)

- **Entities**: 비즈니스 객체와 핵심 로직
  - `User.ts`: 사용자 도메인 로직
  - `Investment.ts`: 투자 비즈니스 규칙
  - `Project.ts`: 프로젝트 관리 로직
  - `AuthUser.ts`: 인증 사용자 엔티티

- **Value Objects**: 불변 값 객체
  - `Money.ts`: 금액 처리 및 계산
  - `Email.ts`: 이메일 검증
  - `PhoneNumber.ts`: 전화번호 검증
  - `*Status.ts`: 상태 관리 객체들

- **Interfaces**: 도메인 서비스 인터페이스
  - `repositories.ts`: 저장소 인터페이스
  - `services.ts`: 도메인 서비스 인터페이스
#### 
2. Application Layer (`src/application/`)
**책임**: 애플리케이션별 비즈니스 규칙
**의존성**: Domain Layer만 의존

- **Use Cases**: 애플리케이션 비즈니스 로직
  - `CreateInvestmentUseCase.ts`: 투자 생성 플로우
  - `GetUserInvestmentsUseCase.ts`: 투자 내역 조회
  - `ProcessDividendUseCase.ts`: 배당금 처리
  - `LoginUseCase.ts`, `RegisterUseCase.ts`: 인증 플로우

- **DTOs**: 데이터 전송 객체
  - `investment.dto.ts`: 투자 관련 DTO
  - `user.dto.ts`: 사용자 관련 DTO
  - `auth.dto.ts`: 인증 관련 DTO

- **Interfaces**: 애플리케이션 인터페이스
  - `gateways.ts`: 외부 서비스 인터페이스
  - `use-cases.ts`: 유스케이스 인터페이스

#### 3. Infrastructure Layer (`src/infrastructure/`)
**책임**: 외부 시스템과의 연동
**의존성**: Application, Domain Layer 의존

- **Controllers**: HTTP 요청/응답 처리
  - `InvestmentController.ts`: 투자 API 엔드포인트
  - `AuthController.ts`: 인증 API 엔드포인트
  - `DashboardController.ts`: 대시보드 API

- **Repositories**: 데이터 저장소 구현
  - `PrismaUserRepository.ts`: 사용자 데이터 액세스
  - `PrismaInvestmentRepository.ts`: 투자 데이터 액세스

- **Gateways**: 외부 서비스 연동
  - `TossPaymentGateway.ts`: 토스 결제 연동
  - `EmailNotificationService.ts`: 이메일 발송
  - `SMSNotificationService.ts`: SMS 발송

- **Mappers**: 데이터 변환
  - `UserMapper.ts`: 도메인-퍼시스턴스 변환
  - `InvestmentMapper.ts`: 투자 데이터 변환

#### 4. Frameworks Layer (`src/frameworks/`)
**책임**: 프레임워크와 외부 라이브러리 관리
**의존성**: 모든 레이어 의존 가능

- **Web Framework**: Next.js 관련
  - `di/`: 의존성 주입 컨테이너
  - `middleware/`: 웹 미들웨어
  - `utils/`: 웹 유틸리티

- **Database**: 데이터베이스 관리
  - `PrismaManager.ts`: Prisma 연결 관리
  - `HealthMonitor.ts`: 데이터베이스 헬스 체크

## 개발 워크플로우

### 1. 환경 설정

```bash
# 프로젝트 클론
git clone <repository-url>
cd citizen-solar-investment

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env.local
# .env.local 파일을 편집하여 필요한 환경 변수 설정

# 데이터베이스 설정
npm run db:generate
npm run db:push
npm run db:seed

# 개발 서버 시작
npm run dev
```

### 2. 개발 사이클

1. **기능 분석**: 요구사항을 도메인 관점에서 분석
2. **도메인 모델링**: 필요한 엔티티와 값 객체 식별
3. **유스케이스 설계**: 애플리케이션 로직 정의
4. **인터페이스 정의**: 필요한 저장소/게이트웨이 인터페이스
5. **구현**: 각 레이어별 구현
6. **테스트**: 단위/통합/E2E 테스트 작성
7. **리뷰**: 코드 리뷰 및 피드백 반영

### 3. Git 워크플로우

```bash
# 새 기능 브랜치 생성
git checkout -b feature/investment-calculator

# 커밋 메시지 컨벤션
git commit -m "feat(domain): add investment calculation logic"
git commit -m "test(application): add investment use case tests"
git commit -m "refactor(infrastructure): optimize database queries"

# 푸시 및 PR 생성
git push origin feature/investment-calculator
```

## 코딩 컨벤션

### 1. 파일 및 디렉토리 명명

```
# 파일명
- 클래스: PascalCase (UserRepository.ts)
- 인터페이스: PascalCase (PaymentGateway.ts)
- 유틸리티: camelCase (formatCurrency.ts)
- 테스트: *.test.ts, *.spec.ts

# 디렉토리명
- kebab-case (use-cases, value-objects)
- 기능별 그룹핑 우선
```

### 2. TypeScript 컨벤션

```typescript
// 인터페이스 정의
export interface UserRepository {
  findById(id: UserId): Promise<User | null>;
  save(user: User): Promise<void>;
}

// 클래스 정의
export class CreateInvestmentUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly investmentRepository: InvestmentRepository
  ) {}

  public async execute(request: CreateInvestmentRequest): Promise<CreateInvestmentResponse> {
    // 구현
  }
}

// 에러 처리
export class InvestmentNotAllowedError extends DomainError {
  readonly code = 'INVESTMENT_NOT_ALLOWED';
  
  constructor(reason: string) {
    super(`Investment not allowed: ${reason}`);
  }
}
```

### 3. 의존성 주입 패턴

```typescript
// 생성자 주입 사용
export class InvestmentController {
  constructor(
    private readonly createInvestmentUseCase: CreateInvestmentUseCase,
    private readonly getUserInvestmentsUseCase: GetUserInvestmentsUseCase
  ) {}
}

// 컨테이너 등록
container.register(
  'InvestmentController',
  () => new InvestmentController(
    container.resolve('CreateInvestmentUseCase'),
    container.resolve('GetUserInvestmentsUseCase')
  ),
  'scoped'
);
```

## 새로운 기능 추가 가이드

### 1. 도메인 우선 접근법

새로운 기능을 추가할 때는 항상 도메인부터 시작합니다:

```typescript
// 1. 도메인 엔티티 정의
export class Dividend {
  constructor(
    private readonly id: DividendId,
    private readonly investmentId: InvestmentId,
    private readonly amount: Money,
    private readonly paymentDate: Date,
    private status: DividendStatus
  ) {}

  public markAsPaid(): void {
    if (this.status.isPaid()) {
      throw new DividendAlreadyPaidError();
    }
    this.status = DividendStatus.paid();
  }
}

// 2. 값 객체 정의
export class DividendStatus {
  private constructor(private readonly value: string) {}

  public static pending(): DividendStatus {
    return new DividendStatus('pending');
  }

  public static paid(): DividendStatus {
    return new DividendStatus('paid');
  }

  public isPaid(): boolean {
    return this.value === 'paid';
  }
}
```

### 2. 유스케이스 구현

```typescript
// 3. 유스케이스 정의
export class ProcessDividendPaymentUseCase {
  constructor(
    private readonly dividendRepository: DividendRepository,
    private readonly paymentGateway: PaymentGateway,
    private readonly notificationService: NotificationService
  ) {}

  public async execute(request: ProcessDividendPaymentRequest): Promise<void> {
    // 1. 배당금 조회
    const dividend = await this.dividendRepository.findById(request.dividendId);
    if (!dividend) {
      throw new DividendNotFoundError();
    }

    // 2. 비즈니스 규칙 검증
    if (dividend.getStatus().isPaid()) {
      throw new DividendAlreadyPaidError();
    }

    // 3. 결제 처리
    await this.paymentGateway.processPayment({
      amount: dividend.getAmount(),
      recipient: dividend.getRecipient()
    });

    // 4. 상태 업데이트
    dividend.markAsPaid();
    await this.dividendRepository.save(dividend);

    // 5. 알림 발송
    await this.notificationService.sendDividendPaymentNotification(dividend);
  }
}
```

### 3. 인프라스트럭처 구현

```typescript
// 4. 저장소 구현
export class PrismaDividendRepository implements DividendRepository {
  constructor(private readonly prisma: PrismaClient) {}

  public async findById(id: DividendId): Promise<Dividend | null> {
    const data = await this.prisma.dividend.findUnique({
      where: { id: id.value }
    });

    return data ? DividendMapper.toDomain(data) : null;
  }

  public async save(dividend: Dividend): Promise<void> {
    const data = DividendMapper.toPersistence(dividend);
    
    await this.prisma.dividend.upsert({
      where: { id: data.id },
      create: data,
      update: data
    });
  }
}

// 5. 컨트롤러 구현
export class DividendController {
  constructor(
    private readonly processDividendPaymentUseCase: ProcessDividendPaymentUseCase
  ) {}

  public async processDividendPayment(request: NextRequest): Promise<NextResponse> {
    try {
      const body = await request.json();
      
      await this.processDividendPaymentUseCase.execute({
        dividendId: new DividendId(body.dividendId)
      });

      return NextResponse.json({ success: true });
    } catch (error) {
      return this.handleError(error);
    }
  }
}
```

### 4. API 라우트 연결

```typescript
// 6. API 라우트 생성
// src/app/api/dividends/[id]/process/route.ts
import { ApiRouteFactory, createDividendController } from '@/frameworks/web/utils/ApiRouteFactory';

export const POST = ApiRouteFactory.createRoute(
  async (request: NextRequest, { params }: { params: { id: string } }) => {
    const requestId = randomUUID();
    const controller = createDividendController(requestId);
    return controller.processDividendPayment(request, params);
  }
);
```

## 테스트 작성 가이드

### 1. 도메인 레이어 테스트

```typescript
// src/domain/entities/__tests__/Dividend.test.ts
describe('Dividend Entity', () => {
  it('should mark dividend as paid', () => {
    // Given
    const dividend = new Dividend(
      new DividendId('div-1'),
      new InvestmentId('inv-1'),
      new Money(100000),
      new Date(),
      DividendStatus.pending()
    );

    // When
    dividend.markAsPaid();

    // Then
    expect(dividend.getStatus().isPaid()).toBe(true);
  });

  it('should throw error when marking already paid dividend', () => {
    // Given
    const dividend = new Dividend(
      new DividendId('div-1'),
      new InvestmentId('inv-1'),
      new Money(100000),
      new Date(),
      DividendStatus.paid()
    );

    // When & Then
    expect(() => dividend.markAsPaid()).toThrow(DividendAlreadyPaidError);
  });
});
```

### 2. 애플리케이션 레이어 테스트

```typescript
// src/application/use-cases/__tests__/ProcessDividendPaymentUseCase.test.ts
describe('ProcessDividendPaymentUseCase', () => {
  let useCase: ProcessDividendPaymentUseCase;
  let mockDividendRepository: jest.Mocked<DividendRepository>;
  let mockPaymentGateway: jest.Mocked<PaymentGateway>;

  beforeEach(() => {
    mockDividendRepository = {
      findById: jest.fn(),
      save: jest.fn()
    };
    mockPaymentGateway = {
      processPayment: jest.fn()
    };

    useCase = new ProcessDividendPaymentUseCase(
      mockDividendRepository,
      mockPaymentGateway,
      mockNotificationService
    );
  });

  it('should process dividend payment successfully', async () => {
    // Given
    const dividend = createTestDividend();
    mockDividendRepository.findById.mockResolvedValue(dividend);

    // When
    await useCase.execute({ dividendId: dividend.getId() });

    // Then
    expect(mockPaymentGateway.processPayment).toHaveBeenCalled();
    expect(mockDividendRepository.save).toHaveBeenCalledWith(dividend);
    expect(dividend.getStatus().isPaid()).toBe(true);
  });
});
```

### 3. 통합 테스트

```typescript
// tests/integration/dividend-api.test.ts
describe('Dividend API Integration', () => {
  let app: NextApiHandler;
  let testDb: TestDatabase;

  beforeAll(async () => {
    testDb = await setupTestDatabase();
    app = createTestApp();
  });

  it('should process dividend payment via API', async () => {
    // Given
    const dividend = await testDb.createDividend({
      status: 'pending',
      amount: 100000
    });

    // When
    const response = await request(app)
      .post(`/api/dividends/${dividend.id}/process`)
      .send({})
      .expect(200);

    // Then
    expect(response.body.success).toBe(true);
    
    const updatedDividend = await testDb.findDividend(dividend.id);
    expect(updatedDividend.status).toBe('paid');
  });
});
```

## 성능 최적화 가이드

### 1. 데이터베이스 최적화

```typescript
// 효율적인 쿼리 작성
export class PrismaInvestmentRepository implements InvestmentRepository {
  public async findUserInvestmentsWithProjects(userId: UserId): Promise<Investment[]> {
    // 관련 데이터를 한 번에 조회
    const data = await this.prisma.investment.findMany({
      where: { userId: userId.value },
      include: {
        project: true,
        user: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return data.map(InvestmentMapper.toDomain);
  }
}

// 인덱스 활용
// prisma/schema.prisma
model Investment {
  id        String   @id @default(cuid())
  userId    String
  projectId String
  amount    Int
  createdAt DateTime @default(now())

  @@index([userId, createdAt]) // 사용자별 투자 내역 조회 최적화
  @@index([projectId, status]) // 프로젝트별 투자 상태 조회 최적화
}
```

### 2. 캐싱 전략

```typescript
// 유스케이스 레벨 캐싱
export class GetDashboardSummaryUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly investmentRepository: InvestmentRepository,
    private readonly cacheService: CacheService
  ) {}

  public async execute(request: GetDashboardSummaryRequest): Promise<GetDashboardSummaryResponse> {
    const cacheKey = `dashboard:${request.userId.value}`;
    
    // 캐시에서 조회
    const cached = await this.cacheService.get(cacheKey);
    if (cached) {
      return cached;
    }

    // 데이터 조회 및 계산
    const summary = await this.calculateDashboardSummary(request.userId);
    
    // 캐시에 저장 (5분)
    await this.cacheService.set(cacheKey, summary, 300);
    
    return summary;
  }
}
```

### 3. API 응답 최적화

```typescript
// 페이지네이션 구현
export class GetUserInvestmentsUseCase {
  public async execute(request: GetUserInvestmentsRequest): Promise<GetUserInvestmentsResponse> {
    const { userId, page = 1, limit = 20 } = request;
    
    const [investments, total] = await Promise.all([
      this.investmentRepository.findByUserIdPaginated(userId, page, limit),
      this.investmentRepository.countByUserId(userId)
    ]);

    return {
      investments: investments.map(InvestmentMapper.toDto),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}
```

## 디버깅 및 트러블슈팅

### 1. 로깅 전략

```typescript
// 구조화된 로깅
export class CreateInvestmentUseCase {
  private readonly logger = new Logger('CreateInvestmentUseCase');

  public async execute(request: CreateInvestmentRequest): Promise<CreateInvestmentResponse> {
    const correlationId = randomUUID();
    
    this.logger.info('Starting investment creation', {
      correlationId,
      userId: request.userId.value,
      amount: request.amount.value
    });

    try {
      // 비즈니스 로직 실행
      const result = await this.processInvestment(request);
      
      this.logger.info('Investment created successfully', {
        correlationId,
        investmentId: result.investmentId.value
      });
      
      return result;
    } catch (error) {
      this.logger.error('Investment creation failed', {
        correlationId,
        error: error.message,
        stack: error.stack
      });
      throw error;
    }
  }
}
```

### 2. 에러 처리 패턴

```typescript
// 도메인 에러 정의
export abstract class DomainError extends Error {
  abstract readonly code: string;
  abstract readonly statusCode: number;
}

export class InvestmentNotAllowedError extends DomainError {
  readonly code = 'INVESTMENT_NOT_ALLOWED';
  readonly statusCode = 400;
}

// 컨트롤러 에러 처리
export class InvestmentController {
  private handleError(error: Error): NextResponse {
    if (error instanceof DomainError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }

    // 예상치 못한 에러
    this.logger.error('Unexpected error', { error: error.message });
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### 3. 헬스 체크 및 모니터링

```typescript
// 헬스 체크 엔드포인트
// src/app/api/health/route.ts
export async function GET() {
  const container = EnhancedContainer.getInstance();
  const health = await container.healthCheck();
  
  return NextResponse.json(health, {
    status: health.healthy ? 200 : 503
  });
}

// 메트릭 수집
// src/app/api/metrics/route.ts
export async function GET() {
  const container = EnhancedContainer.getInstance();
  const stats = container.getStatistics();
  
  return NextResponse.json({
    services: stats,
    timestamp: new Date().toISOString()
  });
}
```

## 배포 가이드

### 1. 환경별 설정

```bash
# 개발 환경
npm run dev

# 프로덕션 빌드
npm run build
npm start

# 테스트 실행
npm run test
npm run test:e2e

# 데이터베이스 마이그레이션
npm run db:migrate
```

### 2. Docker 배포

```dockerfile
# Dockerfile
FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app

COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["npm", "start"]
```

### 3. 환경 변수 관리

```bash
# .env.production
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="..."
NEXTAUTH_URL="https://your-domain.com"

# 결제 게이트웨이
TOSS_CLIENT_KEY="..."
TOSS_SECRET_KEY="..."

# 알림 서비스
EMAIL_API_KEY="..."
SMS_API_KEY="..."

# 모니터링
SENTRY_DSN="..."
```

## 추가 리소스

### 1. 유용한 명령어

```bash
# 코드 품질 검사
npm run lint
npm run type-check

# 테스트 커버리지
npm run test:coverage

# 데이터베이스 관리
npm run db:studio
npm run db:reset
npm run db:seed

# 성능 테스트
npm run test:performance
```

### 2. 개발 도구

- **Prisma Studio**: 데이터베이스 GUI
- **Next.js DevTools**: 개발 도구
- **TypeScript**: 타입 안전성
- **Jest**: 테스트 프레임워크
- **Playwright**: E2E 테스트

### 3. 참고 문서

- [Clean Architecture 원문](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Prisma 공식 문서](https://www.prisma.io/docs)
- [TypeScript 핸드북](https://www.typescriptlang.org/docs)

---

이 가이드는 지속적으로 업데이트됩니다. 질문이나 개선 사항이 있으면 팀에 공유해 주세요.