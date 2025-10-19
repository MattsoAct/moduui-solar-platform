# Clean Architecture Implementation Guide

## 개요

이 문서는 citizen-solar-investment 프로젝트에 적용된 Clean Architecture 패턴의 구현 결과를 설명합니다. Robert C. Martin의 Clean Architecture 원칙을 따라 의존성 규칙을 준수하고 레이어별 책임을 명확히 분리했습니다.

### 리팩토링 완료 현황
- ✅ **Domain Layer**: 모든 엔티티, 값 객체, 도메인 인터페이스 구현 완료
- ✅ **Application Layer**: 유스케이스, DTO, 인터페이스 구현 완료
- ✅ **Infrastructure Layer**: 컨트롤러, 저장소, 게이트웨이, 매퍼 구현 완료
- ✅ **Frameworks Layer**: 의존성 주입, API 팩토리, 데이터베이스 관리 구현 완료
- ✅ **테스트**: 단위 테스트, 통합 테스트, 시스템 테스트 구현 완료
- ✅ **성능 최적화**: 데이터베이스 최적화, API 성능 개선 완료
- ✅ **기존 코드 마이그레이션**: 모든 기존 기능 새 아키텍처로 이전 완료

## 아키텍처 구조

### 레이어 구성

```
src/
├── domain/                 # Entities Layer (가장 내부)
│   ├── entities/          # 도메인 엔티티
│   ├── value-objects/     # 값 객체
│   └── interfaces/        # 도메인 인터페이스
├── application/           # Use Cases Layer
│   ├── use-cases/         # 유스케이스 구현
│   ├── interfaces/        # 유스케이스 인터페이스
│   └── dto/              # 데이터 전송 객체
├── infrastructure/        # Interface Adapters Layer
│   ├── controllers/       # API 컨트롤러
│   ├── repositories/      # 데이터 저장소 구현
│   ├── gateways/         # 외부 서비스 게이트웨이
│   ├── mappers/          # 데이터 매핑
│   ├── services/         # 인프라 서비스
│   └── middleware/       # 미들웨어
├── frameworks/           # Frameworks & Drivers Layer (가장 외부)
│   ├── web/             # Next.js 관련 코드
│   ├── database/        # Prisma 설정
│   └── external/        # 외부 라이브러리 설정
└── shared/              # 공통 유틸리티
    ├── types/           # 공통 타입
    ├── constants/       # 상수
    └── utils/           # 유틸리티 함수
```

### 의존성 규칙

1. **Domain Layer**: 어떤 외부 레이어에도 의존하지 않음
2. **Application Layer**: Domain Layer에만 의존
3. **Infrastructure Layer**: Application과 Domain Layer에 의존
4. **Frameworks Layer**: 모든 내부 레이어에 의존 가능

## 구현된 컴포넌트

### 1. Domain Layer (도메인 레이어)

#### 엔티티 (Entities)
- `User`: 사용자 도메인 엔티티
- `Investment`: 투자 도메인 엔티티
- `Project`: 프로젝트 도메인 엔티티
- `AuthUser`: 인증 사용자 엔티티

#### 값 객체 (Value Objects)
- `Money`: 금액 값 객체
- `Email`: 이메일 값 객체
- `PhoneNumber`: 전화번호 값 객체
- `UserId`, `InvestmentId`, `ProjectId`: ID 값 객체
- `InvestmentStatus`, `InvestmentType`: 투자 관련 값 객체
- `ProjectStatus`: 프로젝트 상태 값 객체
- `VerificationStatus`: 검증 상태 값 객체
- `Password`, `SessionToken`: 인증 관련 값 객체

#### 도메인 인터페이스
- Repository 인터페이스 정의
- Domain Service 인터페이스 정의

### 2. Application Layer (애플리케이션 레이어)

#### 유스케이스 (Use Cases)
- `CreateInvestmentUseCase`: 투자 생성
- `GetUserInvestmentsUseCase`: 사용자 투자 내역 조회
- `ProcessDividendUseCase`: 배당금 처리
- `LoginUseCase`, `RegisterUseCase`: 인증 관련
- `GetDashboardSummaryUseCase`: 대시보드 요약
- `UpdateInvestmentStatusUseCase`: 투자 상태 업데이트

#### 데이터 전송 객체 (DTOs)
- `investment.dto.ts`: 투자 관련 DTO
- `user.dto.ts`: 사용자 관련 DTO
- `project.dto.ts`: 프로젝트 관련 DTO
- `auth.dto.ts`: 인증 관련 DTO
- `dashboard.dto.ts`: 대시보드 관련 DTO
- `dividend.dto.ts`: 배당금 관련 DTO

#### 인터페이스
- Gateway 인터페이스 (결제, 알림 등)
- Use Case 인터페이스
- Repository 인터페이스

### 3. Infrastructure Layer (인프라스트럭처 레이어)

#### 컨트롤러 (Controllers)
- `InvestmentController`: 투자 관련 API 처리
- `UserController`: 사용자 관련 API 처리
- `ProjectController`: 프로젝트 관련 API 처리
- `AuthController`: 인증 관련 API 처리
- `DashboardController`: 대시보드 API 처리

#### 저장소 구현 (Repository Implementations)
- `PrismaUserRepository`: 사용자 데이터 저장소
- `PrismaInvestmentRepository`: 투자 데이터 저장소
- `PrismaProjectRepository`: 프로젝트 데이터 저장소
- `PrismaAuthUserRepository`: 인증 사용자 저장소
- `PrismaSessionRepository`: 세션 저장소
- `PrismaMemberRepository`: 멤버 저장소

#### 게이트웨이 (Gateways)
- `TossPaymentGateway`: 토스 결제 게이트웨이
- `EmailNotificationService`: 이메일 알림 서비스
- `SMSNotificationService`: SMS 알림 서비스

#### 매퍼 (Mappers)
- `UserMapper`: 사용자 도메인-퍼시스턴스 매핑
- `InvestmentMapper`: 투자 도메인-퍼시스턴스 매핑
- `ProjectMapper`: 프로젝트 도메인-퍼시스턴스 매핑

#### 서비스 (Services)
- `JwtTokenService`: JWT 토큰 서비스
- `BcryptPasswordService`: 비밀번호 해싱 서비스
- `AuthNotificationService`: 인증 알림 서비스
- `AuthAuditService`: 인증 감사 서비스

### 4. Frameworks Layer (프레임워크 레이어)

#### 웹 프레임워크 (Web Framework)
- **의존성 주입 컨테이너**: `EnhancedContainer`, `ServiceRegistry`
- **미들웨어**: `RequestScopeMiddleware`
- **API 팩토리**: `ApiRouteFactory`
- **설정**: 웹 프레임워크 설정

#### 데이터베이스 프레임워크
- **Prisma 관리자**: `PrismaManager`
- **헬스 모니터**: `HealthMonitor`
- **초기화**: 데이터베이스 초기화 로직
- **설정**: 데이터베이스 연결 설정

## 의존성 주입 패턴

### 이중 컨테이너 구조

프로젝트는 두 가지 DI 컨테이너를 제공합니다:

#### 1. 기본 DIContainer (`src/frameworks/web/di/container.ts`)
- 간단한 싱글톤 패턴 기반
- 직접적인 의존성 관리
- 빠른 프로토타이핑과 간단한 사용 사례에 적합

```typescript
export class DIContainer {
  private static instance: DIContainer;
  
  // Lazy initialization으로 성능 최적화
  public getUserRepository(): PrismaUserRepository {
    if (!this.userRepository) {
      this.userRepository = new PrismaUserRepository(this.prismaClient);
    }
    return this.userRepository;
  }
}
```

#### 2. 고급 EnhancedContainer (`src/frameworks/web/di/EnhancedContainer.ts`)
- ServiceRegistry 기반 고급 의존성 관리
- 요청 스코프 지원
- 헬스 체크 및 모니터링 기능
- 프로덕션 환경에 최적화

```typescript
export class EnhancedContainer {
  private registry: ServiceRegistry;
  
  // 서비스 라이프사이클 관리
  public startRequestScope(requestId: string): void
  public endRequestScope(requestId: string): void
  
  // 헬스 체크 기능
  public async healthCheck(): Promise<HealthCheckResult>
}
```

### 서비스 등록 패턴

#### 레이어별 서비스 등록
```typescript
// Infrastructure Layer
this.registry.register(
  'UserRepository',
  () => new PrismaUserRepository(this.resolve('PrismaClient')),
  'singleton',
  ['PrismaClient'] // 의존성 명시
);

// Application Layer
this.registry.register(
  'CreateInvestmentUseCase',
  () => new CreateInvestmentUseCase(
    this.resolve('UserRepository'),
    this.resolve('ProjectRepository'),
    this.resolve('InvestmentRepository'),
    this.resolve('PaymentGateway'),
    this.resolve('EmailNotificationService')
  ),
  'singleton',
  ['UserRepository', 'ProjectRepository', 'InvestmentRepository', 'PaymentGateway', 'EmailNotificationService']
);

// Presentation Layer (Request Scoped)
this.registry.register(
  'InvestmentController',
  () => new InvestmentController(
    this.resolve('CreateInvestmentUseCase'),
    this.resolve('GetUserInvestmentsUseCase')
  ),
  'scoped', // 요청별 새 인스턴스
  ['CreateInvestmentUseCase', 'GetUserInvestmentsUseCase']
);
```

## API 라우트 통합

### API 팩토리 패턴

ApiRouteFactory는 Next.js API 라우트와 Clean Architecture 컨트롤러를 연결하는 핵심 컴포넌트입니다.

#### 주요 기능
1. **자동 의존성 주입**: 요청별로 컨트롤러 인스턴스 생성
2. **요청 스코프 관리**: 요청 시작/종료 시 리소스 관리
3. **에러 처리**: 통합된 에러 핸들링
4. **미들웨어 통합**: RequestScopeMiddleware와 연동

```typescript
export class ApiRouteFactory {
  // 투자 관련 API 라우트 생성
  public static createInvestmentRoutes() {
    return {
      GET: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.getUserInvestments(request);
      }),
      POST: withRequestScope(async (request: NextRequest) => {
        const requestId = randomUUID();
        const controller = createInvestmentController(requestId);
        return controller.createInvestment(request);
      })
    };
  }

  // CRUD 패턴 자동화
  public static createCrudRoutes<T>(config: {
    controllerFactory: (requestId: string) => T;
    methods: {
      list?: keyof T;
      create?: keyof T;
      get?: keyof T;
      update?: keyof T;
      delete?: keyof T;
    };
  }) {
    // 자동으로 CRUD 라우트 생성
  }
}
```

### 실제 사용 예시

#### 기본 사용법
```typescript
// src/app/api/investments/route.ts
import { ApiRouteFactory } from '@/frameworks/web/utils/ApiRouteFactory';

const routes = ApiRouteFactory.createInvestmentRoutes();
export const { GET, POST } = routes;
```

#### 고급 사용법
```typescript
// src/app/api/projects/route.ts
import { ApiRouteFactory, createProjectController } from '@/frameworks/web/utils/ApiRouteFactory';

const routes = ApiRouteFactory.createCrudRoutes({
  controllerFactory: createProjectController,
  methods: {
    list: 'getProjects',
    create: 'createProject'
  }
});

export const { GET, POST } = routes;
```

#### 커스텀 라우트
```typescript
// src/app/api/custom/route.ts
import { ApiRouteFactory } from '@/frameworks/web/utils/ApiRouteFactory';

export const POST = ApiRouteFactory.createRoute(
  async (request: NextRequest) => {
    // 커스텀 로직
    return NextResponse.json({ success: true });
  }
);
```

## 데이터 흐름

### 요청 처리 흐름
1. **HTTP 요청** → Next.js API Route
2. **API Route** → Controller (Infrastructure Layer)
3. **Controller** → Use Case (Application Layer)
4. **Use Case** → Domain Entity + Repository Interface
5. **Repository Interface** → Repository Implementation (Infrastructure Layer)
6. **Repository Implementation** → Database (Frameworks Layer)

### 응답 처리 흐름
1. **Database** → Repository Implementation
2. **Repository Implementation** → Domain Entity (via Mapper)
3. **Domain Entity** → Use Case
4. **Use Case** → Controller (via DTO)
5. **Controller** → HTTP Response

## 테스트 전략

### 단위 테스트
- **Domain Layer**: 엔티티와 값 객체 비즈니스 로직
- **Application Layer**: 유스케이스 로직 (의존성 모킹)
- **Infrastructure Layer**: 매퍼와 어댑터

### 통합 테스트
- Repository와 데이터베이스 연동
- Gateway와 외부 서비스 연동
- API 컨트롤러 엔드투엔드

### 시스템 테스트
- 전체 사용자 여정 테스트
- 성능 및 보안 테스트

## 성능 최적화

### 데이터베이스 최적화
- 인덱스 최적화
- 쿼리 성능 모니터링
- 연결 풀링

### API 최적화
- 응답 캐싱
- 요청 압축
- 성능 모니터링 미들웨어

## 보안 고려사항

### 인증 및 권한
- JWT 기반 인증
- 세션 관리
- 권한 검증

### 데이터 보호
- 암호화 서비스
- 감사 로깅
- 보안 헤더

## 마이그레이션 결과

### 달성된 목표
1. ✅ **의존성 규칙 준수**: 모든 레이어가 올바른 방향으로 의존
2. ✅ **비즈니스 로직 분리**: 도메인 레이어에 순수한 비즈니스 로직 격리
3. ✅ **테스트 용이성**: 의존성 주입을 통한 모킹 가능
4. ✅ **확장성**: 새로운 기능 추가 시 기존 코드 영향 최소화
5. ✅ **유지보수성**: 명확한 책임 분리로 코드 이해도 향상

### 기존 기능 호환성
- 모든 기존 API 엔드포인트 유지
- 기존 데이터베이스 스키마 호환
- 기존 프론트엔드 컴포넌트와 연동

## 개발자 가이드

### 새로운 기능 추가 시 절차
1. **도메인 분석**: 새로운 엔티티나 값 객체 필요성 검토
2. **유스케이스 정의**: 애플리케이션 레이어에 유스케이스 추가
3. **인터페이스 정의**: 필요한 Repository나 Gateway 인터페이스 정의
4. **구현**: Infrastructure 레이어에 구현체 작성
5. **컨트롤러**: API 엔드포인트 추가
6. **테스트**: 각 레이어별 테스트 작성

### 코딩 컨벤션
- **파일명**: PascalCase for classes, kebab-case for files
- **디렉토리**: 기능별 그룹핑, 레이어별 분리
- **의존성**: 생성자 주입 방식 사용
- **에러 처리**: 도메인별 커스텀 에러 정의

### 성능 고려사항
- Repository 메서드에서 필요한 데이터만 조회
- DTO를 통한 데이터 전송 최적화
- 캐싱 전략 적용 (필요시)

## 향후 개선 방향

### 단기 개선사항
- [ ] 더 세밀한 에러 처리 및 로깅
- [ ] API 응답 캐싱 전략 확장
- [ ] 성능 모니터링 대시보드 구축

### 장기 개선사항
- [ ] 이벤트 소싱 패턴 도입 검토
- [ ] CQRS 패턴 적용 검토
- [ ] 마이크로서비스 아키텍처 전환 준비

## 참고 자료

- [Clean Architecture by Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)